/*import AuditLog from "../models/AuditLog.js";

// Get all audit logs (Admin)
export const getAllAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ Action_Timestamp: -1 });
    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get logs for logged-in user
export const getMyAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({ User_ID: req.user._id.toString() })
      .sort({ Action_Timestamp: -1 })
      .limit(15);

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get logs of a specific user (Admin)
export const getAuditLogsByUser = async (req, res) => {
  try {
    const logs = await AuditLog.find({ User_ID: req.params.id })
      .sort({ Action_Timestamp: -1 });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Filter logs by type and date range (Admin)
export const filterAuditLogs = async (req, res) => {
  try {
    const { type, from, to } = req.query;
    const filter = {};

    if (type) filter.Action_Type = type;
    if (from || to) filter.Action_Timestamp = {};
    if (from) filter.Action_Timestamp.$gte = new Date(from);
    if (to) filter.Action_Timestamp.$lte = new Date(to);

    const logs = await AuditLog.find(filter).sort({ Action_Timestamp: -1 });
    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Delete logs of a specific user (Admin)
export const deleteAuditLogsByUser = async (req, res) => {
  try {
    await AuditLog.deleteMany({ User_ID: req.params.id });
    return res.status(200).json({
      success: true,
      message: "Audit logs cleared for the user"
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};*/


import AuditLog from "../models/AuditLog.js";
import sequelize, { Op } from "sequelize";

//GET ALL AUDIT LOGS (Admin Only)// Updated for admin role
export const getAllAuditLogs = async (req, res) => {
  if (req.user.Role=="Admin"){
  try {
    const logs = await AuditLog.findAll({
      order: [["Action_Timestamp", "DESC"]],
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}

};

//GET LOGS FOR CURRENT LOGGED-IN USER
export const getMyAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.findAll({
      where: { User_ID: req.user.User_ID },
      order: [["Action_Timestamp", "DESC"]],
      limit: 15,
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

//GET AUDIT LOGS FOR ANY USER (Admin)// Updated for admin role
export const getAuditLogsByUser = async (req, res) => {
  if (req.user.Role == Admin){
  try {
    const logs = await AuditLog.findAll({
      where: { User_ID: req.params.id },
      order: [["Action_Timestamp", "DESC"]],
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

//FILTER AUDIT LOGS
export const filterAuditLogs = async (req, res) => {
  try {
    const { type, from, to } = req.query;
    const filter = {};

    if (type) filter.Action_Type = type;

    // Date filters
    if (from || to) {
      filter.Action_Timestamp = {};
      if (from) filter.Action_Timestamp[Op.gte] = new Date(from);
      if (to) filter.Action_Timestamp[Op.lte] = new Date(to);
    }

    const logs = await AuditLog.findAll({
      where: filter,
      order: [["Action_Timestamp", "DESC"]],
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

//DELETE ALL AUDIT LOGS FOR A USER (Admin) // Updated for admin role
export const deleteAuditLogsByUser = async (req, res) => {
  if (req.user.Role== Admin){
  try {
    await AuditLog.destroy({
      where: { User_ID: req.params.id },
    });

    return res.status(200).json({
      success: true,
      message: "Audit logs cleared for the user",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

