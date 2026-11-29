import mongoose from "mongoose";
import Session from "../models/Session.js";
import Therapist from "../models/Therapist.js";
import { createNotification } from "../services/notificationService.js";
import ClientPackage from "../models/ClientPackage.js";

// Create notification safely

// Get logged-in client's appointments
export const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      client: req.user._id,
    })
      .populate(
        "therapist",
        "name profileImage specialization qualification experience",
      )
      .sort({ sessionDate: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Get client sessions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments",
    });
  }
};

// Get logged-in therapist's appointments
export const getTherapistSessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      therapist: req.user._id,
    })
      .populate("client", "name email phone profileImage")
      .sort({ sessionDate: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Get therapist sessions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist appointments",
    });
  }
};

// Confirm a pending appointment
export const confirmSession = async (req, res) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      therapist: req.user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (session.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending appointments can be confirmed",
      });
    }

    session.status = "confirmed";
    await session.save();

    await createNotification({
      recipientId: session.client,
      recipientType: "client",
      title: "Appointment Confirmed",
      message: "Your therapist has confirmed your appointment.",
      notificationType: "appointment",
      link: "/client/dashboard",
    });

    return res.status(200).json({
      success: true,
      message: "Appointment confirmed successfully",
      session,
    });
  } catch (error) {
    console.error("Confirm session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to confirm appointment",
    });
  }
};

// Therapist: Mark appointment as completed


export const completeSession = async (req, res) => {
  const mongoSession = await mongoose.startSession();

  try {
   let completedSession = null;
   let shouldNotify = false;

    await mongoSession.withTransaction(async () => {
      shouldNotify = false;
completedSession = null;
      const session = await Session.findOne({
        _id: req.params.id,
        therapist: req.user._id,
      }).session(mongoSession);

      if (!session) {
        const error = new Error("Appointment not found");
        error.statusCode = 404;
        throw error;
      }

      if (session.status === "completed") {
        completedSession = session;
        return;
      }

      if (!["confirmed", "rescheduled"].includes(session.status)) {
        const error = new Error(
          "Only confirmed appointments can be completed"
        );
        error.statusCode = 400;
        throw error;
      }

      const [hours, minutes] = session.endTime.split(":").map(Number);
      const appointmentEnd = new Date(session.sessionDate);
      appointmentEnd.setHours(hours, minutes, 0, 0);

      if (appointmentEnd > new Date()) {
        const error = new Error("This appointment has not ended yet");
        error.statusCode = 400;
        throw error;
      }

      // Deduct one session from the selected package.
      if (session.packagePurchase) {
        const updatedPackage = await ClientPackage.findOneAndUpdate(
          {
            _id: session.packagePurchase,
            therapist: session.therapist,
            client: session.client,
            status: "active",
            expiryDate: { $gt: new Date() },
            $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
          },
          {
            $inc: { sessionsUsed: 1 },
          },
          {
            new: true,
            session: mongoSession,
          }
        );

        if (!updatedPackage) {
          const error = new Error(
            "Package unavailable. Appointment completion was not processed."
          );
          error.statusCode = 409;
          throw error;
        }

        if (updatedPackage.sessionsUsed >= updatedPackage.sessionsTotal) {
          updatedPackage.status = "completed";
          await updatedPackage.save({ session: mongoSession });
        }
      }

      // Complete appointment only after package deduction succeeds.
      const updatedSession = await Session.findOneAndUpdate(
        {
          _id: session._id,
          therapist: req.user._id,
          status: { $in: ["confirmed", "rescheduled"] },
          $or: [
  { packageSessionDeducted: false },
  { packageSessionDeducted: { $exists: false } },
],
        },
        {
          $set: {
            status: "completed",
            packageSessionDeducted: Boolean(session.packagePurchase),
          },
        },
        {
          new: true,
          session: mongoSession,
        }
      );

      if (!updatedSession) {
        const error = new Error(
          "Appointment completion could not be processed."
        );
        error.statusCode = 409;
        throw error;
      }

      completedSession = updatedSession;
      shouldNotify = true;
    });

    // Send notification only after the transaction commits.
    if (shouldNotify) {
      await createNotification({
        recipientId: completedSession.client,
        recipientType: "client",
        title: "Post-Session Follow-up",
        message:
          "Your appointment has been marked as completed. Please check your client portal for follow-up information.",
        notificationType: "appointment",
        link: "/client/dashboard",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        completedSession.status === "completed"
          ? "Appointment completed successfully"
          : "Appointment processed successfully",
      session: completedSession,
    });
  } catch (error) {
    console.error("Complete session error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to complete appointment",
    });
  } finally {
    await mongoSession.endSession();
  }
};


// Cancel an appointment
export const cancelSession = async (req, res) => {
  try {
    const { cancellationReason } = req.body;

    const session = await Session.findOne({
      _id: req.params.id,
      therapist: req.user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (!["pending", "confirmed", "rescheduled"].includes(session.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled",
      });
    }

    session.status = "cancelled";
    session.cancellationReason = cancellationReason || "";

    await session.save();

    

    await createNotification({
      recipientId: session.client,
      recipientType: "client",
      title: "Appointment Cancelled",
      message: "Your therapist has cancelled your appointment.",
      notificationType: "appointment",
      link: "/client/dashboard",
    });

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      session,
    });
  } catch (error) {
    console.error("Cancel session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment",
    });
  }
};

// Client: Cancel own appointment
export const cancelMySession = async (req, res) => {
  try {
    const { cancellationReason } = req.body;

    // Validate appointment ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    // Find appointment belonging to logged-in client
    const session = await Session.findOne({
      _id: req.params.id,
      client: req.user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Only active appointments can be cancelled
    if (!["pending", "confirmed", "rescheduled"].includes(session.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled",
      });
    }

    session.status = "cancelled";
    session.cancellationReason = cancellationReason || "";

    await session.save();

    await createNotification({
  recipientId: session.therapist,
  recipientType: "therapist",
  title: "Appointment Cancelled",
  message: "A client has cancelled their appointment.",
  notificationType: "appointment",
  link: "/therapist/schedule",
});

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      session,
    });
  } catch (error) {
    console.error("Client cancel session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment",
    });
  }
};

// Reschedule an appointment
export const rescheduleSession = async (req, res) => {
  try {
    const { sessionDate, startTime, endTime } = req.body;

    if (!sessionDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Date, start time and end time are required",
      });
    }

    // Validate date and 24-hour HH:mm times
    const dateString = String(sessionDate).slice(0, 10);
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !datePattern.test(dateString) ||
      !timePattern.test(startTime) ||
      !timePattern.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date and time",
      });
    }

  const [year, month, day] = dateString.split("-").map(Number);

// Store the selected calendar date consistently as UTC midnight
const newDate = new Date(Date.UTC(year, month - 1, day));

    if (
      newDate.getFullYear() !== year ||
      newDate.getMonth() !== month - 1 ||
      newDate.getDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid appointment date",
      });
    }

    // Prevent rescheduling to the past
    const [hours, minutes] = startTime.split(":").map(Number);
    const appointmentDateTime = new Date(newDate);
    appointmentDateTime.setHours(hours, minutes, 0, 0);

    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a future appointment time",
      });
    }

    const session = await Session.findOne({
      _id: req.params.id,
      therapist: req.user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (!["pending", "confirmed", "rescheduled"].includes(session.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be rescheduled",
      });
    }

    const dayStart = new Date(newDate);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(newDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Prevent overlapping appointments for this therapist or client
    const conflict = await Session.findOne({
      _id: { $ne: session._id },
      status: { $nin: ["cancelled", "completed"] },
      sessionDate: { $gte: dayStart, $lte: dayEnd },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      $or: [{ therapist: req.user._id }, { client: session.client }],
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: "This time slot conflicts with another appointment",
      });
    }

   session.sessionDate = newDate;
session.startTime = startTime;
session.endTime = endTime;
session.status = "rescheduled";
session.reminderSentAt = null;

    await session.save();

    await createNotification({
      recipientId: session.client,
      recipientType: "client",
      title: "Appointment Rescheduled",
      message: `Your appointment has been rescheduled to ${dateString} at ${startTime}.`,
      notificationType: "appointment",
      link: "/client/dashboard",
    });

    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      session,
    });
  } catch (error) {
    console.error("Reschedule session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reschedule appointment",
    });
  }
};

// Create a new appointment
export const createSession = async (req, res) => {
  try {
    const { therapistId, sessionDate, startTime, endTime, sessionType, packagePurchase, } =
      req.body;

    // Check required fields
    if (
      !therapistId ||
      !sessionDate ||
      !startTime ||
      !endTime ||
      !sessionType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all appointment details",
      });
    }

    // Validate therapist ID
    if (!mongoose.Types.ObjectId.isValid(therapistId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid therapist ID",
      });
    }

    // Validate date and time
    const dateString = String(sessionDate).slice(0, 10);
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!datePattern.test(dateString)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid appointment date",
      });
    }

  const [year, month, day] = dateString.split("-").map(Number);

const date = new Date(Date.UTC(year, month - 1, day));

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid appointment date",
      });
    }

    if (
      !timePattern.test(startTime) ||
      !timePattern.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date and time",
      });
    }

    if (!["online", "in-person"].includes(sessionType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session type",
      });
    }

    // Check therapist exists and is active
    const therapist = await Therapist.findOne({
      _id: therapistId,
      accountStatus: "active",
    });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found or inactive",
      });
    }

    // Validate the client's purchased package, if selected
let selectedPackage = null;

if (packagePurchase) {
  if (!mongoose.Types.ObjectId.isValid(packagePurchase)) {
    return res.status(400).json({
      success: false,
      message: "Invalid purchased package ID.",
    });
  }

  selectedPackage = await ClientPackage.findOne({
    _id: packagePurchase,
    client: req.user._id,
    therapist: therapistId,
    status: "active",
    expiryDate: { $gt: new Date() },
    $expr: { $lt: ["$sessionsUsed", "$sessionsTotal"] },
  });

  if (!selectedPackage) {
    return res.status(400).json({
      success: false,
      message: "Selected package is invalid, expired, or has no sessions remaining.",
    });
  }
}

    // Prevent appointments in the past
    const [hours, minutes] = startTime.split(":").map(Number);
    const appointmentDateTime = new Date(date);
    appointmentDateTime.setHours(hours, minutes, 0, 0);

    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a future appointment time",
      });
    }

    // Check overlapping appointments
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const conflict = await Session.findOne({
      status: { $nin: ["cancelled", "completed"] },
      sessionDate: { $gte: dayStart, $lte: dayEnd },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      $or: [{ therapist: therapistId }, { client: req.user._id }],
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: "This appointment time is unavailable",
      });
    }

    const session = await Session.create({
  therapist: therapistId,
  client: req.user._id,
  sessionDate: date,
  startTime,
  endTime,
  sessionType,
  packagePurchase: selectedPackage?._id || null,
  status: "pending",
});

    await createNotification({
      recipientId: therapistId,
      recipientType: "therapist",
      title: "New Appointment Request",
      message: "You have received a new appointment booking request.",
      notificationType: "appointment",
      link: "/therapist/schedule",
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      session,
    });
  } catch (error) {
    console.error("Create session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to book appointment",
    });
  }
};

// Check appointment availability
export const checkAvailability = async (req, res) => {
  try {
    const { therapistId, sessionDate, startTime, endTime } = req.query;

    if (!therapistId || !sessionDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide therapist, date and time details",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(therapistId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid therapist ID",
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !datePattern.test(sessionDate) ||
      !timePattern.test(startTime) ||
      !timePattern.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date and time",
      });
    }

    const [year, month, day] = sessionDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid appointment date",
      });
    }

    const therapist = await Therapist.findOne({
      _id: therapistId,
      accountStatus: "active",
    });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: "Therapist not found or inactive",
      });
    }

    // Prevent checking availability for past appointment times
    const [availabilityHours, availabilityMinutes] = startTime
      .split(":")
      .map(Number);

    const availabilityDateTime = new Date(date);
    availabilityDateTime.setHours(availabilityHours, availabilityMinutes, 0, 0);

    if (availabilityDateTime <= new Date()) {
      return res.status(200).json({
        success: true,
        available: false,
        message: "Please select a future appointment time",
      });
    }

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const conflict = await Session.findOne({
      status: { $nin: ["cancelled", "completed"] },
      sessionDate: { $gte: dayStart, $lte: dayEnd },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      $or: [{ therapist: therapistId }, { client: req.user._id }],
    });

    return res.status(200).json({
      success: true,
      available: !conflict,
      message: conflict
        ? "This time slot is unavailable"
        : "This time slot is available",
    });
  } catch (error) {
    console.error("Check availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check appointment availability",
    });
  }
};
