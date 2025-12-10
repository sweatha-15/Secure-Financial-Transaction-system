/*import User from "../models/User.js";
import Account from "../models/Account.js";   
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

// Detect device
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

// Create user
export const createUser = async (req, res) => {
  try {
    const {
      Email,
      First_Name,
      Last_Name,
      Date_Of_Birth,
      Phone_Number,
      Address,
      SSN,
      Gender,
      Nationality,
      Security_Question,
      Security_Answer,
      Password
    } = req.body;

    const existing = await User.findOne({ Email: Email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    // CREATE USER
    const user = await User.create({
      User_ID: uuidv4(),
      Email,
      First_Name,
      Last_Name,
      Date_Of_Birth,
      Phone_Number,
      Address,
      SSN,
      Gender,
      Nationality,
      Security_Question,
      Security_Answer,
      Password
    });

    // CREATE ACCOUNT FOR NEW USER
    const account = await Account.create({
      Account_ID: uuidv4(),
      User_ID: user.User_ID,
      Account_Type: "Checking",
      Balance: 0,
      Account_Status: "Active"
    });

    // AUDIT LOGS
    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "User Created",
      Action_Description: `User ${user.Email} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "Account Creation",
      Action_Description: "Default checking account created",
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(201).json({
      success: true,
      user,
      account
    });

  } catch (err) {
    console.log("ERR IN USER CREATE:", err);   // DEBUG LINE
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({ success: true, data: users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Delete user by User_ID
export const deleteUserById = async (req, res) => {
  try {
    const user = await User.findOne({ User_ID: req.params.id });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await User.deleteOne({ User_ID: req.params.id });

    await createAuditLog({
      User_ID: req.params.id,
      Action_Type: "User Deleted",
      Action_Description: `User ${user.Email} was deleted using User_ID`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Delete user by Email
export const deleteUserByEmail = async (req, res) => {
  try {
    const { Email } = req.body;
    if (!Email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ Email: Email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await User.deleteOne({ Email: user.Email });

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "User Deleted",
      Action_Description: `User ${user.Email} was deleted using Email`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Update user
export const updateUserById = async (req, res) => {
  try {
    const allowedUpdates = [
      "First_Name",
      "Last_Name",
      "Phone_Number",
      "Address",
      "Gender",
      "Nationality",
      "Status",
      "Email_Confirmed",
      "Phone_Confirmed"
    ];

    const updates = Object.keys(req.body);
    const invalid = updates.some((u) => !allowedUpdates.includes(u));

    if (invalid) {
      return res.status(400).json({ success: false, message: "Invalid update fields" });
    }

    const user = await User.findOneAndUpdate(
      { User_ID: req.params.id },
      req.body,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "User Updated",
      Action_Description: `User ${user.Email} was updated`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findOne({ User_ID: req.params.id });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.Password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Old password is incorrect" });
    }

    // Set new password as plain text — let pre("save") hash it
    user.Password = newPassword;

    await user.save(); // triggers pre-save hook

    return res.status(200).json({ success: true, message: "Password changed successfully" });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};*/


import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { createAuditLog } from "../utils/auditLogger.js";
import { v4 as uuidv4 } from "uuid";
import sequelize from "../config/db.js";
import Account from "../models/Account.js";


// Simple helper to detect if request came from mobile or desktop
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};
//createuser when admin will login 
export const createUserByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    // Ensure only admin can create users
    if (req.user.Role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can create users."
      });
    }
    const {
      Password,
      First_Name,
      Last_Name,
      Date_Of_Birth,
      Email,
      Phone_Number,
      Address,
      SSN,
      Gender,
      Nationality,
      Security_Question,
      Security_Answer,
      Role
    } = req.body;

    // Normalize email
    const normalizedEmail = Email.trim().toLowerCase();

    // Check for duplicate email
    const existingUser = await User.findOne({
      where: { Email: normalizedEmail }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    // Hash password + security answer
    const hashedPassword = await bcrypt.hash(Password, 10);
    const hashedSecurityAnswer = await bcrypt.hash(Security_Answer, 10);

    // Create user (NO USERNAME FIELD)
    const user = await User.create(
      {
        User_ID: uuidv4(),
        Password: hashedPassword,
        First_Name,
        Last_Name,
        Date_Of_Birth,
        Email: normalizedEmail,
        Phone_Number,
        Address,
        SSN,
        Gender,
        Nationality,
        Security_Question,
        Security_Answer: hashedSecurityAnswer,
        Status: "Active",
        Email_Confirmed: 0,
        Phone_Confirmed: 0,
        Role: Role || "user"
      },
      { transaction: t }
    );

    // Create default Checking account
    const account = await Account.create(
      {
        Account_ID: uuidv4(),
        User_ID: user.User_ID,
        Account_Type: "Checking",
        Balance: 0,
        Account_Status: "Active",
        Bank_Name: "Secure Finance Bank",
        Opening_Date: new Date()
      },
      { transaction: t }
    );

    // Audit Log
    await createAuditLog({
      User_ID: user.User_ID,
      Admin_ID: req.user.User_ID,
      Action_Type: "User Created",
      Action_Description: `Admin ${req.user.Email} created user ${user.Email}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    await t.commit();

    return res.status(201).json({
      success: true,
      message: "User created successfully by Admin",
      user,
      defaultAccount: account
    });

  } catch (err) {
    await t.rollback();
    console.error("Admin Create User Error:", err);
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
//this will get only one user and it is by admin only
export const getUserById = async (req, res) => {
  try {
    // Admin only
    if (req.user.Role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const userId = req.params.id;

    // Find the user
    const user = await User.findOne({
      where: { User_ID: userId },
      attributes: {
        exclude: ["Password", "Security_Answer"] // security best practice
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get user's accounts
    const accounts = await Account.findAll({
      where: { User_ID: userId }
    });

    // Create audit log
    await createAuditLog({
      User_ID: userId,
      Admin_ID: req.user.User_ID,
      Action_Type: "View User Details",
      Action_Description: `Admin ${req.user.Email} viewed details of user ${user.Email}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      data: {
        user,
        accounts
      }
    });

  } catch (err) {
    console.error("Get User Error:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

//GET ALL USERS -->updated for admin role
// was _req because vscode or lint will not complain about unused param
// changed to req
export const getAllUsers = async (req, res) => {
  if (req.user.Role== "Admin"){

  try {
    const users = await User.findAll();
    return res.status(200).json({ success: true, data: users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
  else {
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

//DELETE USER BY User_ID -->updated for admin role
export const deleteUserById = async (req, res) => {
  if (req.user.Role == "Admin"){
  try {
    const user = await User.findOne({ where: { User_ID: req.params.id } });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    await User.destroy({ where: { User_ID: req.params.id } });

    await createAuditLog({
      User_ID: req.params.id,
      Action_Type: "User Deleted",
      Action_Description: `User ${user.Email} was deleted using User_ID`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

//DELETE USER BY EMAIL --> updated for admin role
export const deleteUserByEmail = async (req, res) => {
  if (req.user.Role == "Admin"){
  try {
    const { Email } = req.body;
    if (!Email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const normalizedEmail = Email.toLowerCase().trim();

    const user = await User.findOne({ where: { Email: normalizedEmail } });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    await User.destroy({ where: { Email: normalizedEmail } });

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "User Deleted",
      Action_Description: `User ${user.Email} was deleted using Email`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

//UPDATE USER BY User_ID -->updated for admin role
export const updateUserById = async (req, res) => {
  if (req.user.Role == "Admin"){
  try {
    const allowedUpdates = [
      "First_Name",
      "Last_Name",
      "Phone_Number",
      "Address",
      "Gender",
      "Nationality",
      "Status",
      "Email_Confirmed",
      "Phone_Confirmed",
    ];

    const updates = Object.keys(req.body);
    const invalid = updates.some((u) => !allowedUpdates.includes(u));

    if (invalid) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid update fields" });
    }

    // Perform the update
    const [affectedRows] = await User.update(req.body, {
      where: { User_ID: req.params.id },
    });

    if (affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Fetch the updated user so we can return it and log it
    const user = await User.findOne({ where: { User_ID: req.params.id } });

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "User Updated",
      Action_Description: `User ${user.Email} was updated`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
}
};

//CHANGE PASSWORD FOR A USER
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findOne({ where: { User_ID: req.params.id } });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Compare old password with hashed one
    const isMatch = await bcrypt.compare(oldPassword, user.Password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Old password is incorrect" });
    }

    // Set the new password
    user.Password = newPassword;

    await user.save();

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "Password Changed",
      Action_Description: `Password was changed for user ${user.Email}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res
      .status(200)
      .json({ success: true, message: "Password changed successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE USER ONLY IF ALL ACCOUNTS ARE CLOSED (ADMIN ONLY)
export const deleteUserOnlyIfAllAccountsClosed = async (req, res) => {
  try {
    // 1. Admin check
    if (req.user.Role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can delete users.",
      });
    }

    const userId = req.params.id;

    // 2. Find the user
    const user = await User.findOne({ where: { User_ID: userId } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 3. Fetch all accounts of this user
    const accounts = await Account.findAll({
      where: { User_ID: userId },
    });

    // ---- CASE A: No accounts → Delete user immediately ----
    if (accounts.length === 0) {
      await User.destroy({ where: { User_ID: userId } });

      await createAuditLog({
        User_ID: userId,
        Admin_ID: req.user.User_ID,
        Action_Type: "User Deleted",
        Action_Description: `Admin ${req.user.Email} deleted user (no accounts found).`,
        IP_Address: req.ip,
        Device: detectDevice(req),
      });

      return res.status(200).json({
        success: true,
        message: "User deleted successfully (no accounts existed).",
      });
    }

    // ---- CASE B: Accounts exist → all must be CLOSED ----
    const hasOpenAccount = accounts.some(
      (acc) => acc.Account_Status !== "Closed"   // IMPORTANT CASE SENSITIVE CHECK
    );

    if (hasOpenAccount) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete user. One or more accounts are still OPEN. Please close all accounts before deleting the user.",
      });
    }

    // ---- CASE C: All accounts CLOSED → delete user ----
    await User.destroy({ where: { User_ID: userId } });

    await createAuditLog({
      User_ID: userId,
      Admin_ID: req.user.User_ID,
      Action_Type: "User Deleted",
      Action_Description: `Admin ${req.user.Email} deleted the user — all accounts were closed.`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "User deleted successfully — all accounts are closed.",
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
