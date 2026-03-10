import { accountModel } from "../models/account.model.js";

export const createAccount = async (req, res) => {
    try {
        const user = req.user;
        const account = await accountModel.create({ user: user._id })
        res.status(201).json({
            message: "Account created successfully",
            account
        })
    } catch (error) {
        res.status(500).json({ message: "Error creating account", error });
    }
}

export const getUserAccounts = async (req, res) => {
    const account = await accountModel.find({ user: req.user._id });
    res.status(200).json({
        message: "User accounts fetched successfully",
        account
    })
}
export const getAccountBalance = async (req, res) => {

    const { accountId } = req.params;

    console.log("Account ID:", accountId);
    console.log("Logged User:", req.user._id);

    const account = await accountModel.findOne({
        _id: accountId,
        user: req.user._id
    });

    if (!account) {
        return res.status(404).json({ message: "Account not found" });
    }

    const balance = await account.getBalance();

    res.status(200).json({
        message: "Account balance fetched successfully",
        balance
    });
};