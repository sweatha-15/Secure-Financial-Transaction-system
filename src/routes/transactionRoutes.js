import express from "express";
import {
  createTransaction,
  getAllTransactions,
  transferFunds,
  depositFunds,
  withdrawFunds,
  getTransactionHistory
} from "../controllers/transactionController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all transaction routes
router.use(authMiddleware);

router.post("/",authMiddleware, createTransaction);
router.get("/",authMiddleware, getAllTransactions);
router.post("/transfer",authMiddleware, transferFunds);
router.post("/deposit",authMiddleware, depositFunds);
router.post("/withdraw", authMiddleware,withdrawFunds);
router.get("/history/:accountId",authMiddleware, getTransactionHistory);

export default router;
