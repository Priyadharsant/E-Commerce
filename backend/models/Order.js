import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
    {
        slug: { type: String, required: true },
        title: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, default: 1 }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        items: {
            type: [orderItemSchema],
            default: []
        },
        displayAmount: {
            type: Number,
            required: true
        },
        chargedAmountPaise: {
            type: Number,
            required: true,
            default: 100
        },
        currency: {
            type: String,
            default: "INR"
        },
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        razorpayPaymentId: {
            type: String,
            default: null
        },
        razorpaySignature: {
            type: String,
            default: null
        },
        status: {
            type: String,
            enum: ["created", "paid", "failed"],
            default: "created"
        },
        isTestPayment: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Order", orderSchema);
