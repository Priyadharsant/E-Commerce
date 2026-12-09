import React, { useState } from "react";
import { startRazorpayTestPayment } from "../utils/razorpay";

function PaymentModal({ open, items = [], displayAmount = 0, user, onClose, PopUp }) {
    const [processing, setProcessing] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    if (!open) return null;

    const itemTitle =
        items.length === 1
            ? items[0].title
            : `${items.length} item${items.length === 1 ? "" : "s"} in cart`;

    async function handleProceedPayment() {
        setProcessing(true);
        setErrorMsg("");

        await startRazorpayTestPayment({
            items,
            displayAmount,
            user,
            onSuccess: (verification) => {
                setProcessing(false);
                onClose?.();
                PopUp?.({
                    msg: verification?.msg || "Test payment of ₹1 successful!",
                    status: true
                });
            },
            onError: (msg) => {
                setProcessing(false);
                setErrorMsg(msg);
                PopUp?.({
                    msg: msg || "Payment failed",
                    status: false
                });
            },
            onDismiss: () => {
                setProcessing(false);
            }
        });
    }

    return (
        <div className="modalOverlay" onClick={() => !processing && onClose?.()}>
            <div
                className="modalBox paymentNoticeBox"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="paymentModalTitle">Test Payment Notice</h3>

                <div className="paymentWarningBanner">
                    <strong>Warning:</strong> This payment is for <strong>testing only</strong> and{" "}
                    <strong>money will not be refunded</strong>.
                </div>

                <div className="paymentSummaryDetails">
                    <div>
                        <span>Item:</span>
                        <span>{itemTitle}</span>
                    </div>
                    <div>
                        <span>Product Price:</span>
                        <span>₹{displayAmount}</span>
                    </div>
                    <div className="paymentChargeRow">
                        <span>Razorpay Test Charge:</span>
                        <span>₹1 only</span>
                    </div>
                </div>

                {errorMsg && <p className="paymentErrorText">{errorMsg}</p>}

                <div className="modalBtns">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="paymentProceedBtn"
                        onClick={handleProceedPayment}
                        disabled={processing}
                    >
                        {processing ? "Opening Razorpay..." : "Pay ₹1 (Test)"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PaymentModal;
