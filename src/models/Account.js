/*import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
  Account_ID: { type: String, required: true, unique: true },
  User_ID: { type: String, ref: "User", required: true },
  Account_Type: { type: String, enum: ["Savings", "Checking", "Business", "Credit"], required: true },
  Balance: { type: Number, default: 0 },
  Currency: { type: String, default: "USD" },
  Bank_Name: { type: String },
  Account_Status: { type: String, enum: ["Active", "Inactive", "Suspended", "Closed"], default: "Active" },
  Opening_Date: { type: Date, default: Date.now },
  Last_Transaction_Date: { type: Date },
  Overdraft_Limit: { type: Number },
  Interest_Rate: { type: Number },
  Account_Currency: { type: String },
  IBAN: { type: String },
  BIC: { type: String },
  Routing_Number: { type: String },
  Swift_Code: { type: String }
});

export default mongoose.model("Account", accountSchema);*/
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.js";

const Account = sequelize.define(
  "Account",
  {
    Account_ID: {
      type: DataTypes.STRING,
      primaryKey: true,
    },

    User_ID: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    Account_Type: {
      type: DataTypes.ENUM("Savings", "Checking", "Business", "Credit"),
      allowNull: false,
      defaultValue: "Checking",
    },

    Balance: {
      type: DataTypes.DECIMAL(15,2),
      defaultValue: 0.00,
    },

    /*Balance: {
      type: DataTypes.DOUBLE,
      defaultValue: 0,
    },*/

    Currency: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },

    Bank_Name: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },

    Account_Status: {
      type: DataTypes.ENUM("Active", "Inactive", "Suspended", "Closed"),
      defaultValue: "Active",
    },

    Opening_Date: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },

    Last_Transaction_Date: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },

    Overdraft_Limit: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: null,
    },

    Interest_Rate: {
      type: DataTypes.DOUBLE,
      allowNull: true,
      defaultValue: null,
    },

    IBAN: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },

    BIC: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },

    Routing_Number: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },

    Swift_Code: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    // Added Role based access
    //Role_Admin: {
      //type: DataTypes.BOOLEAN,
      //defaultValue: false ,
    
  },
  {
    tableName: "accounts",
    timestamps: false,
    freezeTableName: true,
  }

);

export default Account;
