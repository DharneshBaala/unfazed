
import Message from "../models/Message.js";
import Client from "../models/Client.js";
import { getIO } from "../config/socket.js";

// Get conversation between a client and therapist
export const getConversation = async (req, res) => {
  try {
    let clientId;
    let therapistId;

    if (req.userRole === "client") {
      clientId = req.user._id;
      therapistId = req.user.therapist;
    } else if (req.userRole === "therapist") {
      clientId = req.query.clientId;
      therapistId = req.user._id;

      if (!clientId) {
        return res.status(400).json({
          success: false,
          message: "Client ID is required",
        });
      }

      const client = await Client.findOne({
        _id: clientId,
        therapist: therapistId,
      });

      if (!client) {
        return res.status(403).json({
          success: false,
          message: "This client is not assigned to you",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Unauthorized role",
      });
    }

    if (!therapistId) {
      return res.status(404).json({
        success: false,
        message: "No therapist is assigned",
      });
    }

    // Mark incoming messages as read only when requested
    if (req.query.markRead === "true") {
      await Message.updateMany(
        {
          client: clientId,
          therapist: therapistId,
          senderType: req.userRole === "client" ? "therapist" : "client",
          isRead: false,
        },
        {
          $set: {
            isRead: true,
            readAt: new Date(),
          },
        }
      );
    }

    const messages = await Message.find({
      client: clientId,
      therapist: therapistId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch messages",
    });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (message.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 5000 characters",
      });
    }

    let clientId;
    let therapistId;

    if (req.userRole === "client") {
      clientId = req.user._id;
      therapistId = req.user.therapist;

      if (!therapistId) {
        return res.status(404).json({
          success: false,
          message: "No therapist is assigned",
        });
      }
    } else if (req.userRole === "therapist") {
      clientId = req.body.clientId;
      therapistId = req.user._id;

      if (!clientId) {
        return res.status(400).json({
          success: false,
          message: "Client ID is required",
        });
      }

      const client = await Client.findOne({
        _id: clientId,
        therapist: therapistId,
      });

      if (!client) {
        return res.status(403).json({
          success: false,
          message: "This client is not assigned to you",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Unauthorized role",
      });
    }

    const newMessage = await Message.create({
      therapist: therapistId,
      client: clientId,
      senderType: req.userRole,
      senderId: req.user._id,
      message: message.trim(),
    });

    const recipientRole =
      req.userRole === "client" ? "therapist" : "client";

    const recipientId =
      req.userRole === "client" ? therapistId : clientId;

    getIO()
      .to(`${recipientRole}:${recipientId.toString()}`)
      .emit("new-message", newMessage);

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send message",
    });
  }
};

// Get unread message count for logged-in user
export const getUnreadMessageCount = async (req, res) => {
  try {
    let query = {};

    if (req.userRole === "client") {
      const therapistId = req.user.therapist;

      if (!therapistId) {
        return res.status(200).json({
          success: true,
          unreadCount: 0,
        });
      }

      query = {
        client: req.user._id,
        therapist: therapistId,
        senderType: "therapist",
        isRead: false,
      };
    } else if (req.userRole === "therapist") {
      query = {
        therapist: req.user._id,
        senderType: "client",
        isRead: false,
      };
    } else {
      return res.status(403).json({
        success: false,
        message: "Unauthorized role",
      });
    }

    const unreadCount = await Message.countDocuments(query);

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error("Unread message count error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch unread message count",
    });
  }
};
