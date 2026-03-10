import jwt from "jsonwebtoken";
import { userModel } from "../models/user.model.js";
import { tokenBlackListModel } from "../models/blackList.model.js";

export const authMiddleware = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]; // Check for token in cookies or Authorization header [1] because it is in the format "Bearer token"
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access,token is missing" });
    }

    const blacklistedToken = await tokenBlackListModel.findOne({ token });
    if (blacklistedToken) {
        return res.status(401).json({ message: "Unauthorized access,token is blacklisted" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET
        )
        const user = await userModel.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized access,token is missing" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized access,token is invalid" });
    }
}

export const authSystemMiddleware = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access,token is missing" });
    }
    const isBlackListed = await tokenBlackListModel.findOne({ token });
    if (isBlackListed) {
        return res.status(401).json({ message: "Unauthorized access,token is blacklisted" });
    }


    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.userId).select("+systemUser");
        if (!user || !user.systemUser) {
            return res.status(403).json({ message: "Forbidden access,only system users can perform this action" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized access,token is invalid" });
    }
}
