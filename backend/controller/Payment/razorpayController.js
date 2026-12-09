import crypto from "crypto";
import Razorpay from "razorpay";
import Order from "../../models/Order.js";

const TEST_CHARGE_PAISE = 100; // ₹1 in paise for test payments

function getRazorpayClient() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        return null;
    }

    return new Razorpay({
        key_id: keyId,
        key_secret: keySecret
    });
}

export const createOrder = async (req, res, next) => {
    try {
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(500).json({
                msg: "Razorpay keys are not configured on the server (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)."
            });
        }

        const { items, displayAmount } = req.body || {};
        const normalizedItems = Array.isArray(items)
            ? items
                  .filter((item) => item && item.title)
                  .map((item) => ({
                      slug: String(item.slug || "product"),
                      title: String(item.title),
                      price: Number(item.price) || 0,
                      quantity: Math.max(1, Number(item.quantity) || 1)
                  }))
            : [];

        const computedDisplayAmount =
            Number(displayAmount) > 0
                ? Number(displayAmount)
                : normalizedItems.reduce(
                      (sum, item) => sum + item.price * item.quantity,
                      0
                  );

        const receipt = `test_rcpt_${Date.now()}`;

        // Always charge ₹1 (100 paise) for testing without altering product prices
        const razorpayOrder = await razorpay.orders.create({
            amount: TEST_CHARGE_PAISE,
            currency: "INR",
            receipt,
            notes: {
                testPayment: "true",
                nonRefundable: "true",
                displayAmount: String(computedDisplayAmount),
                chargedInr: "1"
            }
        });

        await Order.create({
            items: normalizedItems,
            displayAmount: computedDisplayAmount,
            chargedAmountPaise: TEST_CHARGE_PAISE,
            currency: razorpayOrder.currency,
            razorpayOrderId: razorpayOrder.id,
            status: "created",
            isTestPayment: true
        });

        return res.status(201).json({
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            displayAmount: computedDisplayAmount,
            chargedAmountInr: 1
        });
    } catch (err) {
        next(err);
    }
};

export const verifyPayment = async (req, res, next) => {
    try {
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keySecret) {
            return res.status(500).json({
                msg: "Razorpay secret is not configured on the server."
            });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body || {};

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                msg: "Missing Razorpay payment verification fields."
            });
        }

        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            await Order.findOneAndUpdate(
                { razorpayOrderId: razorpay_order_id },
                { status: "failed" }
            );
            return res.status(400).json({
                success: false,
                msg: "Payment signature verification failed."
            });
        }

        await Order.findOneAndUpdate(
            { razorpayOrderId: razorpay_order_id },
            {
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                status: "paid"
            }
        );

        return res.status(200).json({
            success: true,
            msg: "Test payment of ₹1 verified successfully.",
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id
        });
    } catch (err) {
        next(err);
    }
};
