
import jwt from "jsonwebtoken";
import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";
import Admin from "../models/Admin.js";

// Verify user authentication
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Authentication configuration error",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;

   // Therapist authentication
if (decoded.role === "therapist") {
  user = await Therapist.findById(decoded.id);

  if (!user) {
    return res.status(401).json({
      message: "Therapist account not found",
    });
  }

  if (user.accountStatus !== "active") {
    return res.status(403).json({
      message:
        user.accountStatus === "pending"
          ? "Your account is awaiting admin approval"
          : user.accountStatus === "rejected"
          ? "Your therapist application has been rejected"
          : "Your therapist account is not active",
      accountStatus: user.accountStatus,
    });
  }
}

    // Client authentication
    else if (decoded.role === "client") {
      user = await Client.findById(decoded.id);

      if (user?.accountStatus === "inactive") {
        return res.status(403).json({
          message: "Account inactive",
        });
      }
    }

    // Admin authentication
    else if (decoded.role === "admin") {
      user = await Admin.findById(decoded.id);

      if (user && user.accountStatus !== "active") {
        return res.status(403).json({
          message: "Admin account is not active",
        });
      }

      // Validate admin token version
      if (user && decoded.tokenVersion !== user.tokenVersion) {
        return res.status(401).json({
          message: "Session expired. Please log in again.",
        });
      }
    }

    // Invalid role
    else {
      return res.status(401).json({
        message: "Invalid user role",
      });
    }

    // Check whether user exists
    if (!user) {
      return res.status(401).json({
        message: "User account not found",
      });
    }

    req.user = user;
    req.userRole = decoded.role;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token",
    });
  }
};

// Restrict access by user role
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};
