/*import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  Transaction_ID: { type: Number, unique: true },
  User_ID: { type: String, ref: "User", required: true },
  Account_ID: { type: String, required: true },
  Transaction_Date: { type: Date, default: Date.now },
  Amount: { type: Number, required: true },
  Transaction_Type: { type: String, enum: ["Debit", "Credit"], required: true },
  Payment_Method: { type: String, enum: ["Bank Transfer","Deposit", "Withdraw"], required: true },
  Merchant_ID: { type: String },
  Transaction_Status: { type: String, enum: ["Pending", "Completed", "Failed", "Cancelled"], default: "Pending" },
  Transaction_Fee: { type: Number },
  Transaction_Description: { type: String },
  Currency: { type: String, default: "USD" },
  Reference_Number: { type: String },
  Fraud_Check: { type: Boolean, default: true },
  Approval_Status: { type: String, enum: ["Approved", "Declined", "Pending"], default: "Pending" }
});

export default mongoose.model("Transaction", transactionSchema);*/

import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Transaction = sequelize.define(
  "Transaction",
  {
    // Unique ID for each transaction (timestamp or manual)
    Transaction_ID: {
      type: DataTypes.STRING,
      primaryKey: true,
    },

    // The user who performed this transaction
    User_ID: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Account on which the transaction was applied
    Account_ID: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // When the transaction occurred
    Transaction_Date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    // Money involved in the transaction
    /*Amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },*/
    Amount: {
      type: DataTypes.DECIMAL(15,2),
      allowNull: false,
    },


    // Debit = money out, Credit = money in
    Transaction_Type: {
      type: DataTypes.ENUM("Debit", "Credit"),
      allowNull: false,
    },

    // Payment method used
    Payment_Method: {
      type: DataTypes.ENUM("Bank Transfer", "Deposit", "Withdraw"),
      allowNull: false,
    },

    // For merchant-based transactions
    Merchant_ID: {
      type: DataTypes.STRING,
    },

    // Execution status
    Transaction_Status: {
      type: DataTypes.ENUM("Pending", "Completed", "Failed", "Cancelled"),
      defaultValue: "Pending",
    },

    // Extra fee if applicable
    Transaction_Fee: {
      type: DataTypes.DOUBLE,
    },

    // Description for clarity (rent, groceries, transfer, etc.)
    Transaction_Description: {
      type: DataTypes.STRING,
    },

    // Currency (default USD)
    Currency: {
      type: DataTypes.STRING,
      defaultValue: "USD",
    },

    // Unique reference number for traceability
    Reference_Number: {
      type: DataTypes.STRING,
    },

    // Whether fraud detection check was applied
    Fraud_Check: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    // Approval status for high-risk transactions
    Approval_Status: {
      type: DataTypes.ENUM("Approved", "Declined", "Pending"),
      defaultValue: "Pending",
    },
    Created_At: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

  },
  {
    tableName: "transactions",
    timestamps: false,
    freezeTableName: true   
  }
);

export default Transaction;

