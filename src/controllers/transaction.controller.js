import { transactionModel } from "../models/transaction.model.js";
import { ledgerModel } from "../models/ledger.model.js";
import { sendEmail, sendRegisterEmail, sendTransactionEmail, sendTransactionFailedEmail } from "../services/email.services.js";
import { accountModel } from "../models/account.model.js";
import mongoose from "mongoose";

/**
 * Create a new transaction between two accounts.
 * 10 steps to create a transaction:
 * 1.validate request body
 * 2.validate idempotency key
 * 3.check account status
 * 4.derive sender balance from ledger
 * 5.create transaction(PENDING)
 * 6.create debit ledger entry
 * 7.create credit ledger entry
 * 8.mark transaction as COMPLETED
 * 9.commit mongodb session
 * 10.send notification to users
 */

export const createTransaction = async (req, res) => {
    try {

        const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

        // Step 1: Validate request body
        if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Step 2: Check accounts
        const fromUserAccount = await accountModel.findOne({
            _id: fromAccount,
            user: req.user._id
        });

        const toUserAccount = await accountModel.findById(toAccount);

        if (!fromUserAccount || !toUserAccount) {
            return res.status(404).json({ message: "Source or destination account not found" });
        }

        // Step 3: Check idempotency
        const existingTxn = await transactionModel.findOne({ idempotencyKey });

        if (existingTxn) {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: existingTxn
            });
        }

        // Step 4: Check account status
        if (fromUserAccount.status !== "active" || toUserAccount.status !== "active") {
            return res.status(400).json({ message: "Both accounts must be active" });
        }

        // Step 5: Check balance
        const balance = await fromUserAccount.getBalance();

        if (balance < amount) {
            return res.status(400).json({ message: "Insufficient balance" });
        }

        let txn;
        let session;

        try {

            session = await mongoose.startSession();
            session.startTransaction();

            // Step 6: Create transaction
            const transaction = await transactionModel.create([{
                fromAccount,
                toAccount,
                amount,
                idempotencyKey,
                status: "PENDING"
            }], { session });

            txn = transaction[0];

            // ⏳ Artificial delay (10 seconds)
            await new Promise(resolve => setTimeout(resolve, 10000));

            // Step 7: Create ledger entries
            await ledgerModel.create([
                { account: fromAccount, amount, transaction: txn._id, type: "DEBIT" },
                { account: toAccount, amount, transaction: txn._id, type: "CREDIT" }
            ], { session, ordered: true });

            // Step 8: Mark transaction completed
            txn.status = "COMPLETED";
            await txn.save({ session });

            // Step 9: Commit transaction
            await session.commitTransaction();
            session.endSession();

        } catch (error) {

            // Handle duplicate idempotency key
            if (error.code === 11000) {

                const existingTxn = await transactionModel.findOne({ idempotencyKey });

                return res.status(200).json({
                    message: "Transaction already processed",
                    transaction: existingTxn
                });
            }

            if (session) {
                await session.abortTransaction();
                session.endSession();
            }

            await transactionModel.findOneAndUpdate(
                { idempotencyKey },
                { status: "FAILED" }
            );

            await sendTransactionFailedEmail(
                req.user.email,
                req.user.name,
                amount,
                toAccount
            );

            return res.status(500).json({
                message: "Transaction failed due to technical issue. Please retry later",
                error: error.message
            });
        }

        // Step 10: Send success email
        await sendTransactionEmail(
            req.user.email,
            req.user.name,
            amount,
            toAccount
        );

        return res.status(201).json({
            message: "Transaction successful",
            transaction: txn
        });

    } catch (error) {

        return res.status(500).json({
            message: "Transaction failed",
            error: error.message
        });
    }
};

export const createInitialFundsTransaction = async (req, res) => {

    const { toAccount, amount, idempotencyKey } = req.body;
    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ message: "All fields are required" });
    }
    const toUserAccount = await accountModel.findOne({ _id: toAccount })
    if (!toUserAccount) {
        return res.status(404).json({ message: "Destination account not found" });

    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })
    if (!fromUserAccount) {
        return res.status(404).json({ message: "System account not found for the user" });
    }
    // session is used to ensure that all the operations either succeed or fail together, maintaining the integrity of the transaction. If any step fails, the session can be aborted, and all changes made during the session will be rolled back, preventing partial updates to the database.
    const session = await mongoose.startSession();
    session.startTransaction();


    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    // Step 6: Create debit ledger entry for the sender's account. This entry will record the amount being debited from the sender's account as part of the transaction. 
    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session })

    const creditLedgerEntry = await ledgerModel.create([{
        account: toUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session })

    transaction.status = "COMPLETED";
    await transaction.save({ session })

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
        message: "Initial funds transaction created successfully",
        transaction: transaction
    })

}