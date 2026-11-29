import Client from "../models/Client.js";
import Package from "../models/Package.js";
import ClientPackage from "../models/ClientPackage.js";

// Therapist: Create a new package
export const createPackage = async (req, res) => {
  try {
    const {
      name,
      description,
      sessionsIncluded,
      price,
      validityDays,
    } = req.body;

    if (
      !name?.trim() ||
      sessionsIncluded === undefined ||
      price === undefined ||
      validityDays === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required package details.",
      });
    }

    const newPackage = await Package.create({
      therapist: req.user._id,
      name,
      description,
      sessionsIncluded,
      price,
      validityDays,
    });

    return res.status(201).json({
      success: true,
      message: "Package created successfully.",
      package: newPackage,
    });
  } catch (error) {
    console.error("Create package error:", error);

    return res.status(
      error.name === "ValidationError" || error.name === "CastError"
        ? 400
        : 500
    ).json({
      success: false,
      message:
        error.name === "ValidationError" || error.name === "CastError"
          ? error.message
          : "Unable to create package.",
    });
  }
};

// Therapist: Get my packages
export const getMyPackages = async (req, res) => {
  try {
    const packages = await Package.find({
      therapist: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    console.error("Get packages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch packages.",
    });
  }
};

// Therapist: Update my package
export const updatePackage = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "sessionsIncluded",
      "price",
      "validityDays",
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
        message: "No valid package details provided.",
      });
    }

    if (
      updates.name !== undefined &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Package name cannot be empty.",
      });
    }

    const updatedPackage = await Package.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist: req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package updated successfully.",
      package: updatedPackage,
    });
  } catch (error) {
    console.error("Update package error:", error);

    return res.status(
      error.name === "ValidationError" || error.name === "CastError"
        ? 400
        : 500
    ).json({
      success: false,
      message:
        error.name === "ValidationError" || error.name === "CastError"
          ? error.message
          : "Unable to update package.",
    });
  }
};

// Therapist: Activate or deactivate my package
export const togglePackageStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const updatedPackage = await Package.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist: req.user._id,
      },
      { $set: { isActive } },
      { new: true }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Package activated successfully."
        : "Package deactivated successfully.",
      package: updatedPackage,
    });
  } catch (error) {
    console.error("Toggle package status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update package status.",
    });
  }
};

// Client: Get active packages from my assigned therapist
export const getAvailablePackages = async (req, res) => {
  try {
    // Find the logged-in client
    const client = await Client.findById(req.user._id).select("therapist");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found.",
      });
    }

    if (!client.therapist) {
      return res.status(404).json({
        success: false,
        message: "No therapist is assigned to this account.",
      });
    }

    // Fetch only active packages from the assigned therapist
    const packages = await Package.find({
      therapist: client.therapist,
      isActive: true,
    })
      .populate(
        "therapist",
        "name specialization qualification experience practiceName slug profileImage"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    console.error("Get available packages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch available packages.",
    });
  }
};


// Client: Get my active purchased packages
export const getMyPurchasedPackages = async (req, res) => {
  try {
    const client = await Client.findById(req.user._id).select("therapist");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found.",
      });
    }

    console.log("Logged-in client ID:", client._id);
    console.log("Assigned therapist ID:", client.therapist);

    if (!client.therapist) {
      return res.status(404).json({
        success: false,
        message: "No therapist is assigned to this account.",
      });
    }

    const purchasedPackages = await ClientPackage.find({
      client: client._id,
      therapist: client.therapist,
      status: "active",
      expiryDate: { $gt: new Date() },
      $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
    })
      .populate("package", "name description sessionsIncluded validityDays")
      .sort({ expiryDate: 1 });

    console.log("Purchased packages found:", purchasedPackages.length);

    return res.status(200).json({
      success: true,
      count: purchasedPackages.length,
      packages: purchasedPackages,
    });
  } catch (error) {
    console.error("Get purchased packages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch purchased packages.",
    });
  }
};
