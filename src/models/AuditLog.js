/*import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    Audit_Log_ID: { 
      type: String, 
      required: true, 
      unique: true 
    },

    User_ID: { 
      type: String, 
      required: true,
      index: true 
    },

    Action_Type: { 
      type: String, 
      required: true 
    },

    Action_Description: { 
      type: String, 
      required: true 
    },

    Admin_ID: { 
      type: String, 
      default: null 
    },

    IP_Address: { 
      type: String 
    },

    Location: { 
      type: String, 
      default: "Unknown" 
    },

    Device: { 
      type: String, 
      enum: ["Desktop", "Mobile", "Tablet", "Unknown"],
      default: "Unknown"
    },

    Action_Timestamp: { 
      type: Date, 
      default: Date.now 
    }
  },
  { collection: "audit_logs" }
);

export default mongoose.model("AuditLog", auditLogSchema);*/


import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const AuditLog = sequelize.define("AuditLog", {
  Audit_Log_ID: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    primaryKey: true         
  },

  User_ID: {
    type: DataTypes.STRING,
    allowNull: false,         
    index: true
  },

  Action_Type: {
    type: DataTypes.STRING,
    allowNull: false           
  },

  Action_Description: {
    type: DataTypes.STRING,
    allowNull: false           
  },

  Admin_ID: {
    type: DataTypes.STRING,
    allowNull: true            
  },

  IP_Address: {
    type: DataTypes.STRING
  },

  Location: {
    type: DataTypes.STRING,
    defaultValue: "Unknown"   
  },

  Device: {
    type: DataTypes.ENUM("Desktop", "Mobile", "Tablet", "Unknown"),
    defaultValue: "Unknown"
  },

  Action_Timestamp: {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: DataTypes.NOW,
  }
}, {
  tableName: "audit_logs",       
  timestamps: false,
  freezeTableName: true    
});

export default AuditLog;

