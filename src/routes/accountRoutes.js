import express from "express";
import {
  createAccount,
  getAllAccounts,
  getAccountById,
  updateAccount,
  deleteAccount
} from "../controllers/accountController.js";

const router = express.Router();

import { authMiddleware } from "../middleware/authMiddleware.js";


router.post("/", authMiddleware, createAccount);//need to check while testing
router.get("/", authMiddleware, getAllAccounts);
router.get("/:id", authMiddleware, getAccountById);
router.put("/:id", authMiddleware, updateAccount);
router.delete("/:id", authMiddleware, deleteAccount);

export default router;
