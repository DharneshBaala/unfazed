
import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";

// Generate a URL-friendly unique slug
const generateUniqueSlug = async (name, therapistId) => {
  const baseSlug =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "therapist";

  let slug = baseSlug;
  let counter = 1;

  while (
    await Therapist.exists({
      slug,
      _id: { $ne: therapistId },
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// Update logged-in therapist's profile
export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "profileImage",
      "specialization",
      "qualification",
      "experience",
      "bio",
      "practiceName",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile fields provided",
      });
    }

    if (
      updates.experience !== undefined &&
      (!Number.isFinite(Number(updates.experience)) ||
        Number(updates.experience) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Experience must be a valid non-negative number",
      });
    }

    if (updates.experience !== undefined) {
      updates.experience = Number(updates.experience);
    }

    if (
      updates.specialization !== undefined &&
      !Array.isArray(updates.specialization)
    ) {
      return res.status(400).json({
        success: false,
        message: "Specialization must be an array",
      });
    }

    const currentTherapist = await Therapist.findById(req.user._id);

    if (!currentTherapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found",
      });
    }

    if (!currentTherapist.slug) {
      updates.slug = await generateUniqueSlug(
        updates.name || currentTherapist.name,
        currentTherapist._id
      );
    }

    const therapist = await Therapist.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Therapist profile updated successfully",
      therapist,
    });
  } catch (error) {
    console.error("Update therapist profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update therapist profile",
    });
  }
};

// Get clients assigned to the logged-in therapist
export const getMyClients = async (req, res) => {
  try {
    const clients = await Client.find({
      therapist: req.user._id,
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: clients.length,
      clients,
    });
  } catch (error) {
    console.error("Get therapist clients error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch clients",
    });
  }
};

// Get all active therapists for public listing
export const getAllTherapists = async (req, res) => {
  try {
    const therapists = await Therapist.find({
      accountStatus: "active",
      isPublic: true,
      isVerified: true,
    }).sort({ createdAt: -1 });

    // Generate missing slugs for existing eligible therapists
    for (const therapist of therapists) {
      if (!therapist.slug) {
        therapist.slug = await generateUniqueSlug(
          therapist.name,
          therapist._id
        );

        await therapist.save();
      }
    }

    // Exclude private information from public response
    const publicTherapists = therapists.map((therapist) => {
      const therapistData = therapist.toObject();

      delete therapistData.password;
      delete therapistData.email;
      delete therapistData.phone;

      return therapistData;
    });

    return res.status(200).json({
      success: true,
      count: publicTherapists.length,
      therapists: publicTherapists,
    });
  } catch (error) {
    console.error("Get all therapists error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapists",
    });
  }
};

// Get one public therapist profile using unique slug
export const getTherapistBySlug = async (req, res) => {
  try {
    const therapist = await Therapist.findOne({
      slug: req.params.slug.toLowerCase(),
      accountStatus: "active",
      isPublic: true,
      isVerified: true,
    }).select("-password -email -phone");

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      therapist,
    });
  } catch (error) {
    console.error("Get therapist profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist profile",
    });
  }
};

