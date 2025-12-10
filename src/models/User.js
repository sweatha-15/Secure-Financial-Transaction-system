/*import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Full User schema including Username for login
const userSchema = new mongoose.Schema(
  {
    User_ID: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    
    First_Name: { type: String, required: true },
    Last_Name: { type: String, required: true },
    Date_Of_Birth: { type: Date },

    Email: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      lowercase: true
    },

    Phone_Number: { type: String },
    Address: { type: String },
    SSN: { type: String },

    Gender: { type: String, enum: ["Male", "Female", "Other"] },
    Nationality: { type: String },

    Registration_Date: { type: Date, default: Date.now },

    Status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended", "Closed"],
      default: "Active"
    },

    Security_Question: { type: String },
    Security_Answer: { type: String }, // hashed
    Email_Confirmed: { type: Boolean, default: false },
    Phone_Confirmed: { type: Boolean, default: false },

    Password: {
      type: String,
      required: true
    }
  },
  {
    collection: "users",
    timestamps: true
  }
);

// Hash password before saving if modified
userSchema.pre("save", async function (next) {
  if (this.isModified("Password")) {
    this.Password = await bcrypt.hash(this.Password, 12);
  }

  if (this.isModified("Security_Answer") && this.Security_Answer) {
    this.Security_Answer = await bcrypt.hash(this.Security_Answer, 12);
  }

  next();
});

// Compare password for login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.Password);
};

// Remove sensitive fields when returning JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.Password;
  delete obj.Security_Answer;
  delete obj.SSN;
  return obj;
};

export default mongoose.model("User", userSchema);*/


import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import bcrypt from "bcryptjs";

// Sequelize User model
const User = sequelize.define(
  "User",
  {
    User_ID: {
      type: DataTypes.STRING,
      primaryKey: true,
    },

    First_Name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    Last_Name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    Date_Of_Birth: {
      type: DataTypes.DATE,
    },

    Email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },

    Phone_Number: {
      type: DataTypes.STRING,
    },

    Address: {
      type: DataTypes.STRING,
    },

    SSN: {
      type: DataTypes.STRING,
    },

    Gender: {
      type: DataTypes.ENUM("Male", "Female", "Other"),
    },

    Nationality: {
      type: DataTypes.STRING,
    },

    Registration_Date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    Status: {
      type: DataTypes.ENUM("Active", "Inactive", "Suspended", "Closed"),
      defaultValue: "Active",
    },

    Security_Question: {
      type: DataTypes.STRING,
    },

    Security_Answer: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    Email_Confirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    Phone_Confirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    Password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // Added Role based access--> newly admin
    Role: {
      type: DataTypes.ENUM("Admin","Users","Auditors"),
      defaultValue:"Admin",
      allowNull: false,
    }
    // Role:{ }
  },
  {
    tableName: "users",         
    timestamps: false,  
    freezeTableName: true         
  }


);

//PASSWORD & SECURITY ANSWER HASHING
User.beforeSave(async (user) => {
  if (user.changed("Password")) {
    user.Password = await bcrypt.hash(user.Password, 12);
  }

  // if (user.changed("Security_Answer") && user.Security_Answer) {
  //   user.Security_Answer = await bcrypt.hash(user.Security_Answer, 12);
  // }
});

//Compare Password
User.prototype.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.Password);
};

//Hide sensitive fields on response (Same as toJSON())
User.prototype.toJSON = function () {
  const user = { ...this.get() };
  delete user.Password;
  delete user.Security_Answer;
  delete user.SSN;
  return user;
};

export default User;

