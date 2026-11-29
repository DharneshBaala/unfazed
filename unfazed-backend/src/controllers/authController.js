import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";
import SubscriptionTierConfig from "../models/SubscriptionTierConfig.js";
import Subscription from "../models/Subscription.js";
import { canAddClient } from "../services/entitlementService.js";

// Generate JWT token
const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Remove password before sending user data
const safeUser = (user, role) => {
  const userData = user.toObject();
  delete userData.password;

  return {
    ...userData,
    role,
  };
};

// Assign Basic subscription if therapist has no active subscription
const ensureBasicSubscription = async (therapistId) => {
  const now = new Date();

  const existingSubscription = await Subscription.findOne({
    therapist: therapistId,
    status: "active",
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  if (existingSubscription) {
    return existingSubscription;
  }

  const basicTier = await SubscriptionTierConfig.findOne({
    slug: "basic",
    isActive: true,
  });

  if (!basicTier) {
    throw new Error("Basic subscription tier not found");
  }

  return Subscription.create({
    therapist: therapistId,
    tier: basicTier._id,
    billingCycle: "yearly",
    amount: 0,
    currency: "INR",
    status: "active",
    startDate: now,
    endDate: new Date("2099-12-31T23:59:59.999Z"),
    autoRenew: false,
  });
};


// THERAPIST REGISTRATION
export const registerTherapist = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      qualification,
      specialization,
      experience,
      bio,
      practiceName,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingTherapist = await Therapist.findOne({
      email: normalizedEmail,
    });

    if (existingTherapist) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate profile image URL if a photo was uploaded
    const profileImage = req.file
      ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
      : "";

    const therapist = await Therapist.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: typeof phone === "string" ? phone.trim() : "",
      qualification:
        typeof qualification === "string" ? qualification.trim() : "",
      specialization: Array.isArray(specialization)
        ? specialization
        : typeof specialization === "string"
          ? specialization.split(",").map((item) => item.trim()).filter(Boolean)
          : [],
      experience: Number.isFinite(Number(experience))
        ? Math.max(0, Number(experience))
        : 0,
      bio: typeof bio === "string" ? bio.trim() : "",
      practiceName:
        typeof practiceName === "string" ? practiceName.trim() : "",
      profileImage,
      accountStatus: "pending",
      isPublic: false,
      isVerified: false,
    });

    console.log("Creating Basic subscription for:", therapist._id);

    await ensureBasicSubscription(therapist._id);

    return res.status(201).json({
      message:
        "Your therapist application has been submitted successfully. Please wait for admin approval before logging in.",
      accountStatus: therapist.accountStatus,
    });
  } catch (error) {
    console.error("Therapist registration error:", error.message);

    return res.status(500).json({
      message: "Unable to register therapist",
    });
  }
};



// CLIENT REGISTRATION

export const registerClient = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingClient = await Client.findOne({
      email: normalizedEmail,
    });

    if (existingClient) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const client = await Client.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      therapist: null,
    });

    const token = generateToken(client._id, "client");

    return res.status(201).json({
      message: "Client registered successfully",
      token,
      user: safeUser(client, "client"),
    });
  } catch (error) {
    console.error("Client registration error:", error.message);

    return res.status(500).json({
      message: "Unable to register client",
    });
  }
};


// THERAPIST LOGIN
export const loginTherapist = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const therapist = await Therapist.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!therapist) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      therapist.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Check therapist account status
    if (therapist.accountStatus !== "active") {
      const messages = {
        pending:
          "Your therapist application is awaiting admin approval.",

        suspended:
          "Your therapist account has been suspended. Please contact support.",

        rejected:
          "Your therapist application has been rejected.",
      };

      return res.status(403).json({
        message:
          messages[therapist.accountStatus] ||
          "Your therapist account is not active.",

        accountStatus: therapist.accountStatus,

        ...(therapist.accountStatus === "rejected" && {
          rejectionReason:
            therapist.rejectionReason || "No rejection reason provided.",
        }),
      });
    }

    const token = generateToken(therapist._id, "therapist");

    return res.status(200).json({
      message: "Therapist login successful",
      token,
      user: safeUser(therapist, "therapist"),
    });
  } catch (error) {
    console.error("Therapist login error:", error.message);

    return res.status(500).json({
      message: "Unable to login",
    });
  }
};


// CLIENT LOGIN
export const loginClient = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const client = await Client.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!client) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (client.accountStatus === "inactive") {
      return res.status(403).json({
        message: "This client account is inactive",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      client.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(client._id, "client");

    return res.status(200).json({
      message: "Client login successful",
      token,
      user: safeUser(client, "client"),
    });
  } catch (error) {
    console.error("Client login error:", error.message);

    return res.status(500).json({
      message: "Unable to login",
    });
  }
};

// GET CURRENT LOGGED-IN USER
export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    message: "Authentication successful",
    user: safeUser(req.user, req.userRole),
  });
};
