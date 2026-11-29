import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";


// ADMIN LOGIN
export const loginAdmin = async (req, res) => {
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

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (admin.accountStatus !== "active") {
      return res.status(403).json({
        message: "Admin account is not active",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: "admin",
        tokenVersion: admin.tokenVersion,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const adminData = admin.toObject();
    delete adminData.password;
    delete adminData.tokenVersion;

    return res.status(200).json({
      message: "Admin login successful",
      token,
      user: {
        ...adminData,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      message: "Unable to login",
    });
  }
};


// ADMIN DASHBOARD SUMMARY
export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalTherapists,
      pendingTherapists,
      approvedTherapists,
      totalClients,
      recentTherapists,
    ] = await Promise.all([
      Therapist.countDocuments(),

      Therapist.countDocuments({
        accountStatus: "pending",
      }),

      Therapist.countDocuments({
        accountStatus: "active",
        isPublic: true,
        isVerified: true,
      }),

      Client.countDocuments(),

      Therapist.find()
        .select("name email qualification accountStatus createdAt")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,

      summary: {
        totalTherapists,
        pendingTherapists,
        approvedTherapists,
        totalClients,
      },

      recentTherapists,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard summary",
    });
  }
};



// GET PENDING THERAPIST REQUESTS
export const getPendingTherapists = async (req, res) => {
  try {
    const therapists = await Therapist.find({
      accountStatus: "pending",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: therapists.length,
      therapists,
    });
  } catch (error) {
    console.error("Pending therapists error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist requests",
    });
  }
};

// GET ONE THERAPIST APPLICATION
export const getTherapistApplication = async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id)
      .select("-password");

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist application not found",
      });
    }

    return res.status(200).json({
      success: true,
      therapist,
    });
  } catch (error) {
    console.error("Therapist application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist application",
    });
  }
};

// APPROVE VERIFIED THERAPIST
export const approveTherapist = async (req, res) => {
  try {
    const therapist = await Therapist.findOne({
      _id: req.params.id,
      accountStatus: "pending",
    });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Pending therapist application not found",
      });
    }

    // Do not approve until credentials have actually been checked.
    if (req.body.credentialsChecked !== true) {
      return res.status(400).json({
        success: false,
        message: "Confirm that professional credentials have been checked",
      });
    }

    if (!therapist.qualification.trim()) {
      return res.status(400).json({
        success: false,
        message: "Therapist qualification details are required",
      });
    }

    therapist.accountStatus = "active";
    therapist.isPublic = true;
    therapist.isVerified = true;
    therapist.verificationReviewedAt = new Date();
    therapist.rejectionReason = "";

    await therapist.save();

    return res.status(200).json({
      success: true,
      message: "Therapist approved successfully",
      therapist: {
        _id: therapist._id,
        name: therapist.name,
        accountStatus: therapist.accountStatus,
        isPublic: therapist.isPublic,
        isVerified: therapist.isVerified,
      },
    });
  } catch (error) {
    console.error("Approve therapist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve therapist",
    });
  }
};

// REJECT THERAPIST APPLICATION
export const rejectTherapist = async (req, res) => {
  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required",
      });
    }

    const therapist = await Therapist.findOne({
      _id: req.params.id,
      accountStatus: "pending",
    });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Pending therapist application not found",
      });
    }

    therapist.accountStatus = "rejected";
    therapist.isPublic = false;
    therapist.isVerified = false;
    therapist.verificationReviewedAt = new Date();
    therapist.rejectionReason = reason.trim();

    await therapist.save();

    return res.status(200).json({
      success: true,
      message: "Therapist application rejected",
    });
  } catch (error) {
    console.error("Reject therapist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject therapist application",
    });
  }
};

// GET APPROVED THERAPISTS
export const getApprovedTherapists = async (req, res) => {
  try {
    const therapists = await Therapist.find({
      accountStatus: "active",
      isPublic: true,
      isVerified: true,
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: therapists.length,
      therapists,
    });
  } catch (error) {
    console.error("Approved therapists error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch approved therapists",
    });
  }
};


// GET INACTIVE THERAPISTS
export const getInactiveTherapists = async (req, res) => {
  try {
    const therapists = await Therapist.find({
      accountStatus: "suspended",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: therapists.length,
      therapists,
    });
  } catch (error) {
    console.error("Inactive therapists error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch inactive therapists",
    });
  }
};

// UPDATE THERAPIST ACCOUNT STATUS
export const updateTherapistStatus = async (req, res) => {
  try {
    const { accountStatus } = req.body;

    if (!["active", "suspended"].includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid therapist account status",
      });
    }

    const therapist = await Therapist.findById(req.params.id);

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found",
      });
    }

    if (accountStatus === "active" && !therapist.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Therapist verification is required before activation",
      });
    }

    therapist.accountStatus = accountStatus;

    if (accountStatus === "active") {
      therapist.isPublic = true;
    } else {
      therapist.isPublic = false;
    }

    await therapist.save();

    return res.status(200).json({
      success: true,
      message: `Therapist ${accountStatus === "active" ? "activated" : "deactivated"} successfully`,
      therapist: {
        _id: therapist._id,
        name: therapist.name,
        accountStatus: therapist.accountStatus,
        isPublic: therapist.isPublic,
        isVerified: therapist.isVerified,
      },
    });
  } catch (error) {
    console.error("Update therapist status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update therapist status",
    });
  }
};


// GET CLIENT LIST
export const getAdminClients = async (req, res) => {
  try {
    const clients = await Client.find()
      .select("name email accountStatus therapist createdAt")
      .populate("therapist", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: clients.length,
      clients,
    });
  } catch (error) {
    console.error("Admin clients error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch clients",
    });
  }
};

// UPDATE CLIENT ACCOUNT STATUS
export const updateClientStatus = async (req, res) => {
  try {
    const { accountStatus } = req.body;

    const allowedStatuses = ["pending", "active", "inactive"];

    if (!allowedStatuses.includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid client account status",
      });
    }

    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found",
      });
    }

    client.accountStatus = accountStatus;

    await client.save();

    return res.status(200).json({
      success: true,
      message: `Client status updated to ${accountStatus}`,
      client: {
        _id: client._id,
        name: client.name,
        accountStatus: client.accountStatus,
      },
    });
  } catch (error) {
    console.error("Update client status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update client status",
    });
  }
};


// REMOVE THERAPIST FROM PUBLIC DIRECTORY
export const removeTherapist = async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id);

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found",
      });
    }

    if (therapist.accountStatus === "suspended") {
      return res.status(400).json({
        success: false,
        message: "Therapist is already suspended",
      });
    }

    therapist.accountStatus = "suspended";
    therapist.isPublic = false;
    therapist.verificationReviewedAt = new Date();

    await therapist.save();

    return res.status(200).json({
      success: true,
      message: "Therapist removed from public directory successfully",
    });
  } catch (error) {
    console.error("Remove therapist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove therapist",
    });
  }
};


// GET ADMIN PROFILE
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user._id).select(
      "name email accountStatus createdAt"
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    return res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin profile",
    });
  }
};


// CHANGE ADMIN PASSWORD
export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Both passwords are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const admin = await Admin.findById(req.user._id).select("+password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);

    // Invalidate all previously issued admin tokens
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Admin password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change admin password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change admin password",
    });
  }
};


// UPLOAD OR UPDATE THERAPIST PROFILE PHOTO
export const updateTherapistProfileImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo",
      });
    }

    const therapist = await Therapist.findById(id);

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found",
      });
    }

    const profileImage = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    therapist.profileImage = profileImage;

    await therapist.save();

    return res.status(200).json({
      success: true,
      message: "Therapist profile photo updated successfully",
      profileImage: therapist.profileImage,
    });
  } catch (error) {
    console.error("Therapist photo upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update therapist photo",
    });
  }
};


// ASSIGN THERAPIST TO CLIENT
export const assignTherapistToClient = async (req, res) => {
  try {
    const { id } = req.params;
    const { therapistId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(therapistId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid client or therapist ID",
      });
    }

    const client = await Client.findById(id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found",
      });
    }

    const therapist = await Therapist.findOne({
      _id: therapistId,
      accountStatus: "active",
      isPublic: true,
      isVerified: true,
    });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Approved therapist not found",
      });
    }

    client.therapist = therapist._id;

    await client.save();

    await client.populate(
      "therapist",
      "name email specialization profileImage"
    );

    return res.status(200).json({
      success: true,
      message: "Therapist assigned successfully",
      client,
    });
  } catch (error) {
    console.error("Assign therapist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to assign therapist",
    });
  }
};
