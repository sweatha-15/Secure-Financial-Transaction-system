/*import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided, access denied"
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token is not valid"
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      success: false,
      message: "Token is not valid"
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "Admin") {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required."
    });
  }
};

export { authMiddleware, adminMiddleware };*/


import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided, access denied"
      });
    }

    // decode token and gives stored payload { id, username, role }
    const decoded = jwt.verify(token, JWT_SECRET);

    // find user using Sequelize
    const user = await User.findOne({
      where: { User_ID: decoded.id }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid token: user not found"
      });
    }

    // attach user object to request for next middlewares/controllers
    req.user = user;
    next();

  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

//Simple check to verify if logged-in user is an Admin
//Only Admin users can perform certain privileged actions
export const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.Role == "Admin") { // updated for admin role
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin privileges required."
  });
};
