/*import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import { v4 as uuidv4 } from "uuid";
import { createAuditLog } from "../utils/auditLogger.js";

// Detect device
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

// Create a transaction
export const createTransaction = async (req, res) => {
  try {
    const transactionData = {
      ...req.body,
      User_ID: req.user._id.toString()
    };

    const transaction = new Transaction(transactionData);
    await transaction.save();

    // Audit log
    await createAuditLog({
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Action_Type: "Transaction Created",
      Action_Description: `Transaction of $${amount} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// Get all transactions
export const getAllTransactions = async (req, res) => {
  try {
    const filter =
      req.user.role === "Admin"
        ? {}
        : { User_ID: req.user._id.toString() };

    const transactions = await Transaction.find(filter);

    res.status(200).json({
      success: true,
      data: transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

//Deposit funds to account
export const depositFunds = async (req, res) => {
  try {
    const { accountId, amount } = req.body;

    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deposit request"
      });
    }

    const account = await Account.findOne({ Account_ID: accountId });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    // Update balance
    account.Balance += amount;
    await account.save();

    // Create transaction log
    const transaction = await Transaction.create({
      Transaction_ID: Date.now(),
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Account_ID: accountId,
      Amount: amount,
      Transaction_Type: "Credit",
      Payment_Method: "Deposit",
      Transaction_Status: "Completed",
      Transaction_Description: `Deposit of $${amount}`,
      Currency: account.Currency,
      Reference_Number: uuidv4()
    });

    // Audit log
    await createAuditLog({
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Action_Type: "Deposit",
      Action_Description: `Deposit of $${amount} to account ${accountId}`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({
      success: true,
      message: "Deposit successful",
      account,
      transaction
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Deposit failed",
      error: err.message
    });
  }
};

//withdraw funds from account
export const withdrawFunds = async (req, res) => {
  try {
    const { accountId, amount } = req.body;

    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid withdrawal request"
      });
    }

    const account = await Account.findOne({ Account_ID: accountId });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    // Check balance
    if (account.Balance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient funds"
      });
    }

    // Update balance
    account.Balance -= amount;
    await account.save();

    // Log transaction
    const transaction = await Transaction.create({
      Transaction_ID: Date.now(),
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Account_ID: accountId,
      Amount: amount,
      Transaction_Type: "Debit",
      Payment_Method: "Withdraw",
      Transaction_Status: "Completed",
      Transaction_Description: `Withdrawal of $${amount}`,
      Currency: account.Currency,
      Reference_Number: uuidv4()
    });

    // Audit log
    await createAuditLog({
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Action_Type: "Withdraw",
      Action_Description: `Withdrawal of $${amount} from account ${accountId}`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal successful",
      account,
      transaction
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Withdrawal failed",
      error: err.message
    });
  }
};


//get transaction history for particular account id
export const getTransactionHistory = async (req, res) => {
  try {
    const { accountId } = req.params;
    const { startDate, endDate, type, minAmount, maxAmount } = req.query;

    const filter = { Account_ID: accountId };

    if (type) filter.Transaction_Type = type;

    if (startDate || endDate) {
      filter.Transaction_Date = {};
      if (startDate) filter.Transaction_Date.$gte = new Date(startDate);
      if (endDate) filter.Transaction_Date.$lte = new Date(endDate);
    }

    if (minAmount || maxAmount) {
      filter.Amount = {};
      if (minAmount) filter.Amount.$gte = Number(minAmount);
      if (maxAmount) filter.Amount.$lte = Number(maxAmount);
    }

    const history = await Transaction.find(filter).sort({ Transaction_Date: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction history",
      error: err.message
    });
  }
};



// Transfer funds
export const transferFunds = async (req, res) => {
  //const session = await mongoose.startSession();
  //session.startTransaction();
  try {
    const { fromAccountId, toAccountId, amount, description } = req.body;

  // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid transfer amount"
      });
    }

    // Fetch accounts
    //const fromAccount = await Account.findOne({ Account_ID: fromAccountId }).session(session);
    //const toAccount = await Account.findOne({ Account_ID: toAccountId }).session(session);
    const fromAccount = await Account.findOne({ Account_ID: fromAccountId });
    const toAccount = await Account.findOne({ Account_ID: toAccountId });

    //Validate accounts
    if (!fromAccount) {
      return res.status(404).json({ success: false, message: "From account not found" });
    }

    if (!toAccount) {
      return res.status(404).json({ success: false, message: "To account not found" });
    }

    // Check sufficient balance
    if (fromAccount.Balance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient funds in source account"
      });
    }
   
    //Perform balance updates automatically
    fromAccount.Balance -= amount;
    toAccount.Balance += amount;

    //await fromAccount.save({ session });
    //await toAccount.save({ session });
    await fromAccount.save();
    await toAccount.save();

   // Create transaction logs
    const transactionOut = new Transaction({
      Transaction_ID: Date.now(),
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Account_ID: fromAccountId,
      Amount: amount,
      Transaction_Type: "Debit",
      Payment_Method: "Bank Transfer",
      Transaction_Status: "Completed",
      Transaction_Description: description || "Transfer to account " + toAccountId,
      Currency: fromAccount.Currency,
      Reference_Number: uuidv4()
    });

    const transactionIn = new Transaction({
      Transaction_ID: Date.now() + 1,
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Account_ID: toAccountId,
      Amount: amount,
      Transaction_Type: "Credit",
      Payment_Method: "Bank Transfer",
      Transaction_Status: "Completed",
      Transaction_Description: description || "Transfer from account " + fromAccountId,
      Currency: toAccount.Currency,
      Reference_Number: uuidv4()
    });

    //await transactionOut.save({ session });
    //await transactionIn.save({ session });
    await transactionOut.save();
    await transactionIn.save();

    // Commit transaction
    //await session.commitTransaction();
    //session.endSession();

    // Audit log
    await createAuditLog({
      //User_ID: req.user._id.toString(),
      User_ID: "test-user",
      Action_Type: "Transaction Created",
      Action_Description: `Transaction of $${amount} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req)
    });

    return res.status(200).json({
      success: true,
      message: "Transfer successful",
      fromAccount,
      toAccount,
      transactions: [transactionOut, transactionIn]
    });

  } catch (error) {
    //await session.abortTransaction();
    //session.endSession();

    console.error("Transfer error:", error);
    return res.status(500).json({
      success: false,
      message: "Transfer failed",
      error: error.message
    });
  }
};*/


import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import { v4 as uuidv4 } from "uuid";
import sequelize from "../config/db.js";
import { createAuditLog } from "../utils/auditLogger.js";

// helper to detect device type
const detectDevice = (req) => {
  const ua = req.headers["user-agent"]?.toLowerCase() || "";
  return ua.includes("mobile") ? "Mobile" : "Desktop";
};

//CREATE A BASIC TRANSACTION
export const createTransaction = async (req, res) => {
  try {
    const transactionData = {
      ...req.body,
      User_ID: req.user.User_ID,
      Transaction_ID: Date.now().toString(),
    };

    const transaction = await Transaction.create(transactionData);

    // Audit log entry
    await createAuditLog({
      User_ID: req.user.User_ID,
      Action_Type: "Transaction Created",
      Action_Description: `Transaction of $${transaction.Amount} was created`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

//GET ALL TRANSACTIONS (Admin sees all)
export const getAllTransactions = async (req, res) => {
  try {
    const filter =
      req.user.Role== Admin // updated for admin role
        ? {}
        : { User_ID: req.user.User_ID };

    const transactions = await Transaction.findAll({ where: filter });

    return res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

//DEPOSIT MONEY INTO AN ACCOUNT
export const depositFunds = async (req, res) => {
  try {
    const { accountId, amount } = req.body;

    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid deposit request" });
    }

    const account = await Account.findOne({ where: { Account_ID: accountId } });

    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    // Update balance
    account.Balance = Number(
      (parseFloat(account.Balance) + parseFloat(amount)).toFixed(2)
    );

    //account.Balance += amount;
    await account.save();

    // Create transaction record
    const transaction = await Transaction.create({
      Transaction_ID: Date.now().toString(),
      User_ID: req.user.User_ID,
      Account_ID: accountId,
      Amount: amount,
      Transaction_Type: "Credit",
      Payment_Method: "Deposit",
      Transaction_Status: "Completed",
      Transaction_Description: `Deposit of $${amount}`,
      Currency: account.Currency,
      Reference_Number: uuidv4(),
    });

    // Audit logging
    await createAuditLog({
      User_ID: req.user.User_ID,
      Action_Type: "Deposit",
      Action_Description: `Deposit of $${amount} to account ${accountId}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "Deposit successful",
      account,
      transaction,
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: "Deposit failed", error: err.message });
  }
};

//WITHDRAW MONEY FROM ACCOUNT
export const withdrawFunds = async (req, res) => {
  try {
    const { accountId, amount } = req.body;

    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid withdrawal request" });
    }

    const account = await Account.findOne({ where: { Account_ID: accountId } });

    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    // Ensure balance is enough
    if (account.Balance < amount) {
      return res.status(400).json({ success: false, message: "Insufficient funds" });
    }

    // Deduct money
    account.Balance = Number(
      (parseFloat(account.Balance) - parseFloat(amount)).toFixed(2)
    );
    //account.Balance -= amount;
    await account.save();

    // Save transaction record
    const transaction = await Transaction.create({
      Transaction_ID: Date.now().toString(),
      User_ID: req.user.User_ID,
      Account_ID: accountId,
      Amount: amount,
      Transaction_Type: "Debit",
      Payment_Method: "Withdraw",
      Transaction_Status: "Completed",
      Transaction_Description: `Withdrawal of $${amount}`,
      Currency: account.Currency,
      Reference_Number: uuidv4(),
    });

    await createAuditLog({
      User_ID: req.user.User_ID,
      Action_Type: "Withdraw",
      Action_Description: `Withdrawal of $${amount} from account ${accountId}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal successful",
      account,
      transaction,
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: "Withdrawal failed", error: err.message });
  }
};

//TRANSACTION HISTORY (FILTERS INCLUDED)
export const getTransactionHistory = async (req, res) => {
  try {
    const { accountId } = req.params;
    const { startDate, endDate, type, minAmount, maxAmount } = req.query;

    const whereClause = { Account_ID: accountId };

    if (type) whereClause.Transaction_Type = type;

    // Date range
    if (startDate || endDate) {
      whereClause.Transaction_Date = {};
      if (startDate) whereClause.Transaction_Date[sequelize.Op.gte] = new Date(startDate);
      if (endDate) whereClause.Transaction_Date[sequelize.Op.lte] = new Date(endDate);
    }

    // Amount filters
    if (minAmount || maxAmount) {
      whereClause.Amount = {};
      if (minAmount) whereClause.Amount[sequelize.Op.gte] = Number(minAmount);
      if (maxAmount) whereClause.Amount[sequelize.Op.lte] = Number(maxAmount);
    }

    // Fetch sorted history
    const history = await Transaction.findAll({
      where: whereClause,
      order: [["Transaction_Date", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction history",
      error: err.message,
    });
  }
};

//TRANSFER FUNDS WITH A DATABASE TRANSACTION
export const transferFunds = async (req, res) => {
  const t = await sequelize.transaction(); // MySQL safe transaction

  try {
    const { fromAccountId, toAccountId, amount, description } = req.body;

    if (!amount || amount <= 0)
      return res.status(400).json({ success: false, message: "Invalid transfer amount" });

    // Find accounts
    const fromAccount = await Account.findOne({ where: { Account_ID: fromAccountId } });
    const toAccount = await Account.findOne({ where: { Account_ID: toAccountId } });

    if (!fromAccount) return res.status(404).json({ success: false, message: "From account not found" });
    if (!toAccount) return res.status(404).json({ success: false, message: "To account not found" });

    // Balance check
    if (fromAccount.Balance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient funds in source account",
      });
    }

    // Adjust balances inside MySQL transaction
    fromAccount.Balance = (parseFloat(fromAccount.Balance) - parseFloat(amount)).toFixed(2);
    toAccount.Balance = (parseFloat(toAccount.Balance) + parseFloat(amount)).toFixed(2);

    //fromAccount.Balance -= amount;
    //toAccount.Balance += amount;

    await fromAccount.save({ transaction: t });
    await toAccount.save({ transaction: t });

    // Create outgoing record
    const transactionOut = await Transaction.create(
      {
        Transaction_ID: Date.now().toString(),
        User_ID: req.user.User_ID,
        Account_ID: fromAccountId,
        Amount: amount,
        Transaction_Type: "Debit",
        Payment_Method: "Bank Transfer",
        Transaction_Status: "Completed",
        Transaction_Description: description || `Transfer to ${toAccountId}`,
        Currency: fromAccount.Currency,
        Reference_Number: uuidv4(),
      },
      { transaction: t }
    );

    // Create incoming record
    const transactionIn = await Transaction.create(
      {
        Transaction_ID: (Date.now() + 1).toString(),
        User_ID: req.user.User_ID,
        Account_ID: toAccountId,
        Amount: amount,
        Transaction_Type: "Credit",
        Payment_Method: "Bank Transfer",
        Transaction_Status: "Completed",
        Transaction_Description: description || `Transfer from ${fromAccountId}`,
        Currency: toAccount.Currency,
        Reference_Number: uuidv4(),
      },
      { transaction: t }
    );

    // Commit transaction
    await t.commit();

    await createAuditLog({
      User_ID: req.user.User_ID,
      Action_Type: "Transfer",
      Action_Description: `Transferred $${amount} from ${fromAccountId} to ${toAccountId}`,
      IP_Address: req.ip,
      Device: detectDevice(req),
    });

    return res.status(200).json({
      success: true,
      message: "Transfer successful",
      fromAccount,
      toAccount,
      transactions: [transactionOut, transactionIn],
    });

  } catch (error) {
    await t.rollback();
    console.error("Transfer error:", error);

    return res.status(500).json({
      success: false,
      message: "Transfer failed",
      error: error.message,
    });
  }
};

