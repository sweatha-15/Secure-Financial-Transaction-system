import { v4 as uuidv4 } from "uuid";
import AuditLog from "../models/AuditLog.js";
import { Op } from "sequelize";

export const createAuditLog = async (data, transaction = null) => {
  try {
    // 1. Create log
    await AuditLog.create(
      {
        Audit_Log_ID: uuidv4(),
        User_ID: data.User_ID,
        Action_Type: data.Action_Type,
        Action_Description: data.Action_Description,
        Admin_ID: data.Admin_ID || null,
        IP_Address: data.IP_Address || "Unknown",
        Location: data.Location || "Unknown",
        Device: data.Device || "Unknown",
      },
      { transaction }
    );

    // 2. Keep only latest 15 logs per user
    const logs = await AuditLog.findAll({
      where: { User_ID: data.User_ID },
      order: [["Action_Timestamp", "DESC"]],
    });

    if (logs.length > 15) {
      const toDelete = logs.slice(15).map(l => l.Audit_Log_ID);
      await AuditLog.destroy({
        where: { Audit_Log_ID: toDelete },
        transaction
      });
    }

  } catch (err) {
    console.error("Audit log error:", err);
  }
};
