
import express from "express";

import {
  getMySessions,
  getTherapistSessions,
  confirmSession,
  completeSession,
  cancelSession,
  cancelMySession,
  rescheduleSession,
  createSession,
  checkAvailability,
} from "../controllers/schedulingController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Check appointment availability
router.get(
  "/availability",
  protect,
  authorizeRoles("client"),
  checkAvailability
);

// Client: View appointments
router.get(
  "/my-sessions",
  protect,
  authorizeRoles("client"),
  getMySessions
);

// Client: Book appointment
router.post(
  "/",
  protect,
  authorizeRoles("client"),
  createSession
);

// Client: Cancel own appointment
router.patch(
  "/my-sessions/:id/cancel",
  protect,
  authorizeRoles("client"),
  cancelMySession
);

// Therapist: View appointments
router.get(
  "/therapist-sessions",
  protect,
  authorizeRoles("therapist"),
  getTherapistSessions
);


// Therapist: Confirm appointment
router.patch(
  "/:id/confirm",
  protect,
  authorizeRoles("therapist"),
  confirmSession
);

// Therapist: Complete appointment
router.patch(
  "/:id/complete",
  protect,
  authorizeRoles("therapist"),
  completeSession
);

// Therapist: Cancel appointment
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("therapist"),
  cancelSession
);

// Therapist: Reschedule appointment
router.patch(
  "/:id/reschedule",
  protect,
  authorizeRoles("therapist"),
  rescheduleSession
);

export default router;

