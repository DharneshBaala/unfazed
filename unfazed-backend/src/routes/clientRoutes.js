
import express from "express";

import {
  getMyTherapist,
  getMyProfile,
  updateMyProfile,
} from "../controllers/clientController.js";

import {
  getMyIntake,
  saveMyIntake,
} from "../controllers/clientIntakeController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get the logged-in client's assigned therapist
router.get(
  "/my-therapist",
  protect,
  authorizeRoles("client"),
  getMyTherapist
);

// Get the logged-in client's profile
router.get(
  "/my-profile",
  protect,
  authorizeRoles("client"),
  getMyProfile
);

// Update the logged-in client's profile
router.put(
  "/my-profile",
  protect,
  authorizeRoles("client"),
  updateMyProfile
);

// Get the logged-in client's intake form
router.get(
  "/my-intake",
  protect,
  authorizeRoles("client"),
  getMyIntake
);

// Create or update the logged-in client's intake form
router.put(
  "/my-intake",
  protect,
  authorizeRoles("client"),
  saveMyIntake
);

export default router;
