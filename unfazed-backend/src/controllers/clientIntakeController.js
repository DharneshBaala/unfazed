
import ClientIntake from "../models/ClientIntake.js";

// Client: Get my intake form
export const getMyIntake = async (req, res) => {
  try {
    const intake = await ClientIntake.findOne({
      client: req.user._id,
    });

    return res.status(200).json({
      success: true,
      intake,
    });
  } catch (error) {
    console.error("Get intake error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load intake form.",
    });
  }
};

// Client: Create or update my intake form
export const saveMyIntake = async (req, res) => {
  try {
    const client = req.user;

    if (!client.therapist) {
      return res.status(400).json({
        success: false,
        message: "No therapist is assigned to your account.",
      });
    }

    const {
      reasonForSeekingSupport,
      goals,
      relevantBackground,
      preferredSessionType,
      status,
      consentGiven,
    } = req.body;

    if (
      preferredSessionType !== undefined &&
      !["online", "in_person", ""].includes(preferredSessionType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid preferred session type.",
      });
    }

    if (
      status !== undefined &&
      !["draft", "submitted"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid intake status.",
      });
    }

    if (
      consentGiven !== undefined &&
      typeof consentGiven !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid consent value.",
      });
    }

    const intakeData = {
      reasonForSeekingSupport,
      goals,
      relevantBackground,
      preferredSessionType,
    };

    let intake = await ClientIntake.findOne({
      client: client._id,
    });

    if (!intake) {
      intake = new ClientIntake({
        client: client._id,
        therapist: client.therapist,
      });
    }

    const nextStatus = status ?? intake.status;
    const nextConsent = consentGiven ?? intake.consentGiven;

    // Submitted forms require explicit consent
    if (nextStatus === "submitted" && nextConsent !== true) {
      return res.status(400).json({
        success: false,
        code: "CONSENT_REQUIRED",
        message: "Please provide consent before submitting the intake form.",
      });
    }

    Object.keys(intakeData).forEach((key) => {
      if (intakeData[key] !== undefined) {
        intake[key] = intakeData[key];
      }
    });

    if (status !== undefined) {
      intake.status = status;
    }

    if (consentGiven === true && intake.consentGiven !== true) {
      intake.consentGiven = true;
      intake.consentAt = new Date();
      intake.consentVersion = "v1";
    } else if (consentGiven === false) {
      intake.consentGiven = false;
      intake.consentAt = null;
    }

    intake.therapist = client.therapist;

    await intake.save();

    return res.status(200).json({
      success: true,
      message: "Intake form saved successfully.",
      intake,
    });
  } catch (error) {
    console.error("Save intake error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to save intake form.",
    });
  }
};

// Therapist: View intake forms from assigned clients
export const getTherapistIntakes = async (req, res) => {
  try {
    const intakes = await ClientIntake.find({
      therapist: req.user._id,
    })
      .populate("client", "name email phone")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: intakes.length,
      intakes,
    });
  } catch (error) {
    console.error("Get therapist intakes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load client intake forms.",
    });
  }
};
