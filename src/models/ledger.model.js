import mongoose from 'mongoose';

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Ledger entry must belong to an account"],
        index: true,
        immutable: true // This field cannot be changed after the ledger entry is created
    },
    amount:{
        type: Number,
        required:[true, "Amount is required for creating a ledger entry"],
        immutable: true
    },
    transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Transaction",
        required: [true, "Ledger entry must be associated with a transaction"],
        index: true,
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ["DEBIT", "CREDIT"],
            message: "Ledger entry type must be either DEBIT or CREDIT"
        },
        required: [true, "Ledger entry type is required"],
        immutable: true
    }
}, { timestamps: true})


function preventLedgerModification(){
    throw new Error("Ledger entries are immutable and cannot be modified or deleted");
}
// The above function is used to prevent any modifications or deletions of ledger entries. It will be called before any update or delete operations on the ledger collection, ensuring that once a ledger entry is created, it cannot be changed or removed, thus maintaining the integrity of the financial records.
ledgerSchema.pre('findOneAndUpdate',preventLedgerModification)
ledgerSchema.pre('updateOne',preventLedgerModification)
ledgerSchema.pre('deleteOne',preventLedgerModification)
ledgerSchema.pre('remove',preventLedgerModification)
ledgerSchema.pre('deleteMany',preventLedgerModification)
ledgerSchema.pre('updateMany',preventLedgerModification)
ledgerSchema.pre('findOneAndDelete',preventLedgerModification)
ledgerSchema.pre('findOneAndReplace',preventLedgerModification)


export const ledgerModel = mongoose.model("Ledger",ledgerSchema);