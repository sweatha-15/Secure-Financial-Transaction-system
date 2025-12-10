import express from "express";
import { registerUser, login, getProfile } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", login);
router.get("/profile", authMiddleware, getProfile);
//router.get("/profile", getProfile);(need to check while testing)


export default router;