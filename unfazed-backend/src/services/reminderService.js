
import Session from "../models/Session.js";
import { createNotification } from "./notificationService.js";

// Send reminders approximately 24 hours before appointments
export const sendAppointmentReminders = async () => {
  try {
    const now = new Date();

    const reminderStart = new Date(
      now.getTime() + 24 * 60 * 60 * 1000 - 5 * 60 * 1000
    );

    const reminderEnd = new Date(
      now.getTime() + 24 * 60 * 60 * 1000 + 5 * 60 * 1000
    );

    const startOfDay = new Date(reminderStart);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(reminderEnd);
    endOfDay.setHours(23, 59, 59, 999);

    const sessions = await Session.find({
      status: { $in: ["confirmed", "rescheduled"] },
      reminderSentAt: null,
      sessionDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    let remindersSent = 0;

    for (const session of sessions) {
      const [hours, minutes] = session.startTime
        .split(":")
        .map(Number);

      const appointmentDateTime = new Date(session.sessionDate);
      appointmentDateTime.setHours(hours, minutes, 0, 0);

      if (
        appointmentDateTime < reminderStart ||
        appointmentDateTime > reminderEnd
      ) {
        continue;
      }

      await createNotification({
        recipientId: session.client,
        recipientType: "client",
        title: "Appointment Reminder",
        message:
          "Your appointment is scheduled to start in approximately 24 hours.",
        notificationType: "reminder",
        link: "/client/dashboard",
      });

      session.reminderSentAt = new Date();
      await session.save();

      remindersSent++;
    }

    console.log("Appointment reminders sent:", remindersSent);
  } catch (error) {
    console.error("Appointment reminder service error:", error);
  }
};
