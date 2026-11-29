
import express from "express";

import {
  getSubscriptionTiers,
  getMySubscription,
  createSubscriptionOrder,
  verifySubscriptionPayment,
} from "../controllers/subscriptionController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Get available subscription tiers
router.get("/tiers", getSubscriptionTiers);

// Therapist: Get current subscription
router.get(
  "/my-subscription",
  protect,
  authorizeRoles("therapist"),
  getMySubscription
);

// Therapist: Create subscription payment order
router.post(
  "/create-order",
  protect,
  authorizeRoles("therapist"),
  createSubscriptionOrder
);

// Therapist: Verify subscription payment
router.post(
  "/verify-payment",
  protect,
  authorizeRoles("therapist"),
  verifySubscriptionPayment
);

export default router;
