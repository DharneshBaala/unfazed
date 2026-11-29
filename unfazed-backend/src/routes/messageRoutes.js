
import express from "express";

import {
  getConversation,
  sendMessage,
  getUnreadMessageCount,
} from "../controllers/messageController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  requireEntitlement,
} from "../middleware/entitlementMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("client", "therapist"));

// Get unread message count
router.get(
  "/unread-count",
  requireEntitlement("messaging"),
  getUnreadMessageCount
);

// Get conversation history
router.get(
  "/conversation",
  requireEntitlement("messaging"),
  getConversation
);

// Send a message
router.post(
  "/",
  requireEntitlement("messaging"),
  sendMessage
);

export default router;
