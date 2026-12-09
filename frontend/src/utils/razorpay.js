import { ENDPOINTS } from "../config/api";
import { fetchJson } from "./api";

function loadRazorpayScript() {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export async function startRazorpayTestPayment({
    items,
    displayAmount,
    user,
    onSuccess,
    onError,
    onDismiss
}) {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
        onError?.("Razorpay SDK failed to load. Please check your internet connection.");
        return;
    }

    let orderData;
    try {
        orderData = await fetchJson(ENDPOINTS.CREATE_ORDER, {
            method: "POST",
            body: JSON.stringify({ items, displayAmount })
        });
    } catch (err) {
        onError?.(err?.message || "Failed to create Razorpay order.");
        return;
    }

    const itemSummary =
        items && items.length === 1
            ? items[0].title
            : `${items?.length || 1} items`;

    const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "FakeKart (Test Payment)",
        description: `Test payment for ${itemSummary} — ₹1 only (Non-refundable)`,
        order_id: orderData.orderId,
        prefill: {
            name: user?.username || "Test User"
        },
        notes: {
            test_mode: "true",
            non_refundable: "Money will not be refunded",
            original_price: String(displayAmount)
        },
        theme: {
            color: "#ffd814"
        },
        handler: async function (response) {
            try {
                const verification = await fetchJson(ENDPOINTS.VERIFY_PAYMENT, {
                    method: "POST",
                    body: JSON.stringify({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    })
                });
                onSuccess?.(verification);
            } catch (err) {
                onError?.(err?.message || "Payment verification failed.");
            }
        },
        modal: {
            ondismiss: function () {
                onDismiss?.();
            }
        }
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (resp) {
        onError?.(resp?.error?.description || "Payment failed. Please try again.");
    });
    rzp.open();
}
