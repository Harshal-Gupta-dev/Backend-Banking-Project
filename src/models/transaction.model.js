const mongoose = require("mongoose")
const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "account must needed to send a amount"],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "account must needed to recieve an amount"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
            message: "Status can be either PENDING< COMPLETED,FAILED or REVERSED",
        },
        default: "PENDING",
    },
    amount: {
        type: Number,
        required: [true, "Amount is required for creating a transaction"],
    },
    idempotencyKey: {
        type: String,
        required: [true, "idempotencyKeyy key is required to create transaction"],
        index: true,
        unique: true
    }
}, {
    timestamps: true
})

const transactionModel = mongoose.model("transactions", transactionSchema)
module.exports = transactionModel
