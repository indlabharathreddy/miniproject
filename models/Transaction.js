const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    senderAccount: String,
    receiverAccount: String,
    amountPaise: {
        type: Number,
        required: true,
        min: 1
    },
    type: String,
    status: {
        type: String,
        enum: ["pending", "completed", "rejected"]
    },
    riskScore: Number,
    referenceId: {
        type: String,
        unique: true
    }
}, { timestamps: true });

module.exports = mongoose.model(
    "Transaction",
    transactionSchema
);