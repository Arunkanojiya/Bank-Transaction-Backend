import mongoose from 'mongoose';
import { ledgerModel } from './ledger.model.js';

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Account must belong to a user"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["active", "frozen", "closed"],
            message: "Status must be either active, frozen or closed"
        },
        default: "active",
    },
    currency: {
        "type": String,
        "required": [true, "Currency is required for creating an account"],
        default: "INR"
    }
}, { timestamps: true })

accountSchema.index({ user: 1, status: 1 }); // it is used to create a compound index on the user and status fields. This index will improve the performance of queries that filter accounts based on both the user and their status. For example, if you frequently query for all active accounts belonging to a specific user, this index will allow MongoDB to quickly locate those accounts without having to scan the entire collection.

accountSchema.methods.getBalance = async function () {
    const balanceData = await ledgerModel.aggregate([
        { $match: { account: this._id } },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{
                    $subtract:["$totalCredit","$totalDebit"]
                }
            }
        }
    ])

    if(balanceData.length === 0){
        return 0;
    }
    return balanceData[0].balance; // The balance is calculated by subtracting the total debit from the total credit. If there are no ledger entries for the account, the balance will be 0.
}


export const accountModel = mongoose.model("Account", accountSchema);