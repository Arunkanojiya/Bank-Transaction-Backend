import { Router } from 'express';
import { authMiddleware, authSystemMiddleware } from '../middleware/auth.middleware.js';
import { createInitialFundsTransaction, createTransaction } from '../controllers/transaction.controller.js';
const router = Router();

router.post("/", authMiddleware);
router.post("/system/initial-funds", authMiddleware,authSystemMiddleware,createInitialFundsTransaction);

router.post("/", authMiddleware,createTransaction);

export default router;