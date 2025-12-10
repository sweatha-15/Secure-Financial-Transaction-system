/*import Account from "../models/Account.js";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

// Detect device
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

// Create account
export const createAccount = async (req, res) => {
  try {
    const accountData = {
      ...req.body,
      User_ID: req.user._id.toString(),
      Account_ID: uuidv4()
    };

    const account = new Account(accountData);
    await account.save();

    // Audit log
    await createAuditLog({
      User_ID: req.user._id.toString(),
      Action_Type: "Account Created",
      Action_Description: `Account ${account.Account_ID} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    res.status(201).json({ success: true, data: account });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get all accounts
export const getAllAccounts = async (req, res) => {
  try {
    const accounts = await Account.find();
    res.status(200).json({ success: true, data: accounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get account by ID
export const getAccountById = async (req, res) => {
  try {
    const account = await Account.findOne({ Account_ID: req.params.id });
    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    res.status(200).json({ success: true, data: account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update account
export const updateAccount = async (req, res) => {
  try {
    const allowedUpdates = ["Balance", "Account_Status", "Interest_Rate", "Overdraft_Limit"];
    const updates = Object.keys(req.body);
    const isValidOperation = updates.every((key) => allowedUpdates.includes(key));

    if (!isValidOperation) {
      return res.status(400).json({ success: false, message: "Invalid update fields" });
    }

    const account = await Account.findOneAndUpdate(
      { Account_ID: req.params.id.toString().trim() },
      req.body,
      { new: true }
    );

    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    // Audit log
    await createAuditLog({
      User_ID: req.user._id.toString(),
      Action_Type: "Account Updated",
      Action_Description: `Account ${account.Account_ID} was updated`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    res.status(200).json({
      success: true,
      message: "Account updated successfully",
      data: account
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Close account
export const deleteAccount = async (req, res) => {
  try {
    const account = await Account.findOne({ Account_ID: req.params.id });
    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    account.Account_Status = "Closed";
    await account.save();

    // Audit log
    await createAuditLog({
      User_ID: req.user._id.toString(),
      Action_Type: "Account Closed",
      Action_Description: `Account ${account.Account_ID} was closed`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    res.status(200).json({
      success: true,
      message: "Account closed successfully"
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};*/


import Account from "../models/Account.js";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

// Detect device helper
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

//CREATE ACCOUNT
export const createAccount = async (req, res) => {
  try {
    // TEMP FIX — require User_ID from request body remove this if when auth works
    if (!req.body.User_ID) {
      return res.status(400).json({
        success: false,
        message: "User_ID is required (auth disabled for testing)"
      });
    }

    const accountData = {
      ...req.body,
      User_ID: req.user.User_ID,
      Account_ID: uuidv4(),
      Account_Status: "Active",
      //uncomment above three lines and comment below two lines when auth works(done)
      //Account_ID: req.body.Account_ID || uuidv4(),

      //Account_Status: req.body.Account_Status || "Active"
    };

    const account = await Account.create(accountData);

    // Audit log
    await createAuditLog({
      //uncomment below user id when auth works and comment above one(done)
      //User_ID: "test_user",
      User_ID: req.user.User_ID,
      Action_Type: "Account Created",
      Action_Description: `Account ${account.Account_ID} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(201).json({
      success: true,
      data: account,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

//GET ALL ACCOUNTS -- updated for admin role
export const getAllAccounts = async (req, res) => {
  if(req.user.Role == Admin){
  try {
    const accounts = await Account.findAll();

    return res.status(200).json({
      success: true,
      data: accounts,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
else{
  return res.status(400).json({success: false,message: "No Admin? No Access."});
} 

};

//GET ACCOUNT BY ID (Is this is only for admin need to check)
export const getAccountById = async (req, res) => {
  try {
    const account = await Account.findOne({
      where: { Account_ID: req.params.id },
    });

    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

//UPDATE ACCOUNT
export const updateAccount = async (req, res) => {
  try {
    const allowedUpdates = ["Balance", "Account_Status", "Interest_Rate", "Overdraft_Limit"];
    const updates = Object.keys(req.body);

    const isValidOperation = updates.every((key) => allowedUpdates.includes(key));
    if (!isValidOperation) {
      return res.status(400).json({ success: false, message: "Invalid update fields" });
    }

    const [affectedRows] = await Account.update(req.body, {
      where: { Account_ID: req.params.id },
    });

    if (affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    const updatedAccount = await Account.findOne({ where: { Account_ID: req.params.id } });

    // Audit log
    await createAuditLog({
      User_ID: req.user.User_ID,
      Action_Type: "Account Updated",
      Action_Description: `Account ${updatedAccount.Account_ID} was updated`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "Account updated successfully",
      data: updatedAccount,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

// //CLOSE ACCOUNT (Soft Delete)
// export const deleteAccount = async (req, res) => {
//   try {
//     const account = await Account.findOne({
//       where: { Account_ID: req.params.id },
//     });

//     if (!account) {
//       return res.status(404).json({ success: false, message: "Account not found" });
//     }

//     await Account.update(
//       { Account_Status: "Closed" },
//       { where: { Account_ID: req.params.id } }
//     );

//     // Audit Log
//     await createAuditLog({
//       User_ID: req.user.User_ID,
//       Action_Type: "Account Closed",
//       Action_Description: `Account ${req.params.id} was closed`,
//       IP_Address: req.ip,
//       Device: detectDevice(req),
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Account closed successfully",
//     });
//   } catch (err) {
//     return res.status(500).json({ success: false, message: err.message });
//   }
// };

// CLOSE ACCOUNT (Soft Delete)
export const deleteAccount = async (req, res) => {
  try {
    // 1. Find the account
    const account = await Account.findOne({
      where: { Account_ID: req.params.id },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    // 2. Soft delete (close)
    await Account.update(
      { Account_Status: "Closed" },
      { where: { Account_ID: req.params.id } }
    );

    // 3. Audit Log
    await createAuditLog({
      User_ID: account.User_ID,       // user who owns this account
      Admin_ID: req.user.User_ID,    // admin who closed it
      Action_Type: "Account Closed",
      Action_Description: `Admin ${req.user.Email} closed account ${req.params.id}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "Account closed successfully",
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
