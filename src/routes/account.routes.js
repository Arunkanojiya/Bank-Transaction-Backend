import express from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createAccount, getAccountBalance, getUserAccounts } from '../controllers/account.controller.js';
const router = express.Router();

router.post("/",authMiddleware,createAccount);

router.get("/",authMiddleware,getUserAccounts);

router.get("/balance/:accountId",authMiddleware,getAccountBalance);

export default router;