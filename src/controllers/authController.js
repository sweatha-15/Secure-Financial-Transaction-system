/*import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Account from "../models/Account.js";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Detect device
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

// REGISTER USER + AUTO CREATE ACCOUNT
export const register = async (req, res) => {
  try {
    const {
      Username,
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
      role
    } = req.body;

    const existing = await User.findOne({ Email: Email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    const user = await User.create({
      User_ID: uuidv4(),
      Username,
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
      Password,
      role: role || "User"
    });

    const account = await Account.create({
      Account_ID: uuidv4(),
      User_ID: user.User_ID,
      Account_Type: "Checking",
      Balance: 0,
      Account_Status: "Active"
    });

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "Account Creation",
      Action_Description: "Default checking account created for new user",
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
      account
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// LOGIN USER
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ Username: username });

    if (!user) {
      await createAuditLog({
        User_ID: "UNKNOWN",
        Action_Type: "Suspicious Activity",
        Action_Description: `Login failed. Username '${username}' not found.`,
        IP_Address: req.ip,
        Device: detectDevice(req)
      });

      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await createAuditLog({
        User_ID: user.User_ID,
        Action_Type: "Suspicious Activity",
        Action_Description: "Login failed due to wrong password",
        IP_Address: req.ip,
        Device: detectDevice(req)
      });

      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { id: user._id, Username: user.Username, role: user.role },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "Login",
      Action_Description: "User logged in successfully",
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        Username: user.Username,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Error during login"
    });
  }
};

// GET PROFILE
export const getProfile = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: {
        id: req.user._id,
        Username: req.user.Username,
        role: req.user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching profile"
    });
  }
};*/

// src/controllers/authController.js

import sequelize from "../config/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Account from "../models/Account.js";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Helper function to detect if device is mobile or desktop
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

/**
 * REGISTER USER (Email + Password, hashed) + AUTO CREATE DEFAULT ACCOUNT
 */
export const registerUser = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const {
      Username,            // optional – only if your table has this column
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
      Role,                // optional – default will be "user" if not provided
    } = req.body;

    if (!Email || !Password) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    const normalizedEmail = Email.toLowerCase().trim();

    // Check if email already exists
    const emailExists = await User.findOne({ where: { Email: normalizedEmail } });
    if (emailExists) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(Password, 10);

    // --- CREATE USER ---
    const user = await User.create(
      {
        User_ID: uuidv4(),
        Username: Username || null,        // if you don't have Username column, remove this line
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
        Security_Answer,
        Status: "Active",
        Email_Confirmed: 0,
        Phone_Confirmed: 0,
        Role: Role || "user",
      },
      { transaction: t }
    );

    // --- CREATE DEFAULT ACCOUNT ---
    await Account.create(
      {
        Account_ID: uuidv4(),
        User_ID: user.User_ID,
        Account_Type: "Checking",
        Balance: 0,
        Currency: "USD",          // default currency
        Account_Status: "Active",
      },
      { transaction: t }
    );

    // --- AUDIT ---
    await createAuditLog(
      {
        User_ID: user.User_ID,
        Action_Type: "Account Creation",
        Action_Description: "Default checking account created for new user",
        IP_Address: req.ip,
        Device: detectDevice(req),
      },
      t
    );

    await t.commit();

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (err) {
    await t.rollback();
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * LOGIN USER (Email + Password)
 */
export const login = async (req, res) => {
  try {
    const { Email, Password } = req.body;

    if (!Email || !Password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    const normalizedEmail = Email.toLowerCase().trim();

    // Find user by Email
    const user = await User.findOne({ where: { Email: normalizedEmail } });

    if (!user) {
      // Suspicious: email not found
      await createAuditLog({
        User_ID: "UNKNOWN",
        Action_Type: "Suspicious Activity",
        Action_Description: `Login failed. Email '${normalizedEmail}' not found.`,
        IP_Address: req.ip,
        Device: detectDevice(req),
      });

      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare hashed password
    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      // Suspicious: wrong password
      await createAuditLog({
        User_ID: user.User_ID,
        Action_Type: "Suspicious Activity",
        Action_Description: "Login failed due to wrong password",
        IP_Address: req.ip,
        Device: detectDevice(req),
      });

      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create JWT – store id + Email + Role
    const token = jwt.sign(
      {
        id: user.User_ID,
        Email: user.Email,
        Role: user.Role,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Log successful login
    await createAuditLog({
      User_ID: user.User_ID,
      Action_Type: "Login",
      Action_Description: "User logged in successfully",
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.User_ID,
        Email: user.Email,
        Role: user.Role,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Error during login",
    });
  }
};

/**
 * GET LOGGED-IN USER PROFILE
 * (requires authMiddleware to set req.user)
 */
export const getProfile = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: {
        id: req.user.User_ID,
        Email: req.user.Email,
        Role: req.user.Role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching profile",
    });
  }
};

