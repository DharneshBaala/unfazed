
import express from "express";

import {
  getMyPayments,
  getTherapistPayments,
  createPaymentOrder,
  verifyPayment,
} from "../controllers/paymentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All payment requests require authentication
router.use(protect);

// Client: View payment history
router.get(
  "/my-payments",
  authorizeRoles("client"),
  getMyPayments
);

// Client: Create a payment order
router.post(
  "/create-order",
  authorizeRoles("client"),
  createPaymentOrder
);

// Client: Verify a payment
router.post(
  "/verify",
  authorizeRoles("client"),
  verifyPayment
);

// Therapist: View payment history
router.get(
  "/therapist-payments",
  authorizeRoles("therapist"),
  getTherapistPayments
);

export default router;
