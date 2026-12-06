const mongoose = require("mongoose")

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "Ledger must be associated with an account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "amount is required to create ledger entry"],
        immutable: true,
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        required: [true, "ledger must be associated with a transaction"],
        immutable: true,
        index: true
    },
    type: {
        type: String,
        enum: {
            values: ["CREDIT", "DEBIT"],
            mmessage: "Type can be either credited and debited"
        },
        required: [true, "Ledger type is required"],
        immutable: true
    }
})


function preventLedgerModification(){
    throw new Error("ledger enteries cannot be modified or deleted");
}

ledgerSchema.pre('findOneAndUpdate',preventLedgerModification)
ledgerSchema.pre('updateOne',preventLedgerModification)
ledgerSchema.pre('deleteOne',preventLedgerModification)
ledgerSchema.pre('replaceOne',preventLedgerModification)
ledgerSchema.pre('deleteMany',preventLedgerModification)
ledgerSchema.pre('updateMany',preventLedgerModification)
ledgerSchema.pre('findOneAndDelete',preventLedgerModification)
ledgerSchema.pre('findOneAndReplace',preventLedgerModification)


const ledgerModel= mongoose.model('ledger',ledgerSchema)

module.exports= ledgerModel  