import express from "express";

import {
  updateMyProfile,
  getMyClients,
  getAllTherapists,
  getTherapistBySlug,
} from "../controllers/therapistController.js";

import {
  getTherapistIntakes,
} from "../controllers/clientIntakeController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  requireEntitlement,
} from "../middleware/entitlementMiddleware.js";

const router = express.Router();

// Public: Get all active therapists
router.get("/", getAllTherapists);

// Therapist: Get intake forms from assigned clients
router.get(
  "/intakes",
  protect,
  authorizeRoles("therapist"),
  getTherapistIntakes
);

// Get clients assigned to the logged-in therapist
router.get(
  "/my-clients",
  protect,
  authorizeRoles("therapist"),
  getMyClients
);

// Update logged-in therapist's profile
router.put(
  "/my-profile",
  protect,
  authorizeRoles("therapist"),
  requireEntitlement("customProfile"),
  updateMyProfile
);

// Public: Get one therapist using their unique slug
router.get("/:slug", getTherapistBySlug);

export default router;
