import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Transaction must have a source account"],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Transaction must have a destination account"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
        },
        default: "PENDING",
    },
    amount: {
        type: Number,
        required: [true, "Transaction must have an amount"],
    },
    idempotencyKey: {
        type: String,
        required: [true, "Transaction must have an idempotency key"],
        unique: [true, "Idempotency key must be unique"],
    }
}, { timestamps: true })

export const transactionModel = mongoose.model("Transaction", transactionSchema);