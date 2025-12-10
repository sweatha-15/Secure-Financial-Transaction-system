import express from "express";
import {
  getAllAuditLogs,
  getMyAuditLogs,
  getAuditLogsByUser,
  filterAuditLogs,
  deleteAuditLogsByUser
} from "../controllers/auditController.js";

const router = express.Router();
// Middleware
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js";

router.get("/me", authMiddleware, getMyAuditLogs);
router.get("/all", adminMiddleware, getAllAuditLogs);
router.get("/user/:id", adminMiddleware, getAuditLogsByUser);
router.get("/filter", adminMiddleware, filterAuditLogs);
router.delete("/user/:id", adminMiddleware, deleteAuditLogsByUser);

export default router;
