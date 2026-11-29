import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";

// Get the logged-in client's assigned therapist
// @route GET /api/clients/my-therapist
// @access Private - Client

// Get the logged-in client's assigned therapist
// @route GET /api/clients/my-therapist
// @access Private - Client
export const getMyTherapist = async (req, res) => {
  try {
    const therapistId = req.user.therapist;

    if (!therapistId) {
      return res.status(404).json({
        success: false,
        message: "No therapist is assigned to your account",
      });
    }

    const therapist = await Therapist.findById(therapistId).select(
      "name email phone profileImage specialization qualification experience bio practiceName"
    );

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found",
      });
    }

    return res.status(200).json({
      success: true,
      therapist,
    });
  } catch (error) {
    console.error("Get client therapist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist details",
    });
  }
};



// Get logged-in client's profile
// @route GET /api/clients/my-profile
export const getMyProfile = async (req, res) => {
  try {
    const client = await Client.findById(req.user._id).select(
      "name email phone profileImage dateOfBirth accountStatus createdAt"
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found",
      });
    }

    return res.status(200).json({
      success: true,
      client,
    });
  } catch (error) {
    console.error("Get client profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// Update logged-in client's profile
// @route PUT /api/clients/my-profile
export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = ["name", "phone", "dateOfBirth", "profileImage"];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.name !== undefined &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    if (
      updates.phone !== undefined &&
      typeof updates.phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    if (
      updates.profileImage !== undefined &&
      typeof updates.profileImage !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile image",
      });
    }

    if (
      updates.dateOfBirth !== undefined &&
      updates.dateOfBirth !== ""
    ) {
      const date = new Date(updates.dateOfBirth);

      if (Number.isNaN(date.getTime()) || date > new Date()) {
        return res.status(400).json({
          success: false,
          message: "Invalid date of birth",
        });
      }

      updates.dateOfBirth = date;
    } else if (updates.dateOfBirth === "") {
      updates.dateOfBirth = null;
    }

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    const client = await Client.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "name email phone profileImage dateOfBirth accountStatus createdAt"
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      client,
    });
  } catch (error) {
    console.error("Update client profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};
