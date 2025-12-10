import express from "express";

import {
  createUserByAdmin,
  deleteUserById,
  deleteUserByEmail,
  getAllUsers,
  updateUserById,
  changePassword,
  deleteUserOnlyIfAllAccountsClosed,
  getUserById
} from "../controllers/userController.js";

const router = express.Router();


//Authentication is added
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js";
router.use(authMiddleware);
router.post("/create", adminMiddleware, createUserByAdmin);
router.get("/:id",adminMiddleware,getUserById);
router.get("/", adminMiddleware, getAllUsers); // Admin only
router.delete("/:id", adminMiddleware, deleteUserById);
router.delete("/", adminMiddleware, deleteUserByEmail);
router.put("/:id", updateUserById);
router.put("/:id/password", authMiddleware, changePassword);
router.delete("/conditional/:id",adminMiddleware,deleteUserOnlyIfAllAccountsClosed);
export default router;
