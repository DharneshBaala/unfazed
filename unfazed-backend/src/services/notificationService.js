import Notification from "../models/Notification.js";

// Centralized notification creation service
export const createNotification = async ({
  recipientId,
  recipientType,
  title,
  message,
  notificationType = "appointment",
  link = "",
}) => {
  try {
    const notification = await Notification.create({
      recipientId,
      recipientType,
      title,
      message,
      notificationType,
      link,
    });

    return notification;
  } catch (error) {
    // Notification failure should not affect the main operation
    console.error("Notification creation error:", error);
    return null;
  }
};