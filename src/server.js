/*import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000; // Changed to 5000 for consistency
const URI = process.env.MONGODB_URI || "mongodb://localhost:27017/BankTransaction"; // Default to local MongoDB if no URI in .env

if (!URI) {
  console.error("MONGODB_URI is not set. Please check your .env file.");
  process.exit(1);
}

app.use(express.json());

// Health check route
app.get("/health", (_req, res) => res.status(200).send("OK"));

// Import routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/auditlogs", auditRoutes);

// Default route
app.get("/", (_req, res) => {
  res.send("Secure Financial Transaction Management API is running...");
});

// Connect to MongoDB and start the server
mongoose
  .connect(URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Handle async errors globally
process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
});*/


import express from "express";
import dotenv from "dotenv";
dotenv.config(); 
import sequelize from "./config/db.js"; 

const app = express();
const PORT = process.env.PORT || 5000;

// Parse JSON
app.use(express.json());

//HEALTH CHECK
app.get("/health", (_req, res) => res.status(200).send("OK"));

console.log("MYSQL ENV:", process.env.MYSQL_USER, process.env.MYSQL_PASSWORD);

//IMPORT MODELS
import "./models/User.js";
import "./models/Account.js";
import "./models/Transaction.js";
import "./models/AuditLog.js";

//IMPORT ROUTES
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

//MOUNT ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/auditlogs", auditRoutes);

//ROOT ROUTE
app.get("/", (_req, res) => {
  res.send("Secure Financial Transaction Management API (MySQL Version) is running...");
});

//START SERVER AFTER DB CONNECTS & TABLES SYNC
const startServer = async () => {
  try {
    // Try to connect to MySQL
    await sequelize.authenticate();
    console.log("MySQL connected successfully!");

    // Only sync models that DO NOT affect existing tables
    //await sequelize.sync({ alter: true });   
    await sequelize.sync();
    console.log("Database synced successfully!");

    // Start API Server
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("MySQL connection error:", err);
    process.exit(1);
  }
};

startServer();

//GLOBAL ERROR HANDLER
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
});
