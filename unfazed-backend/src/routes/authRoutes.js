
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  getCurrentUser,
  registerTherapist,
  registerClient,
  loginTherapist,
  loginClient,
} from "../controllers/authController.js";

const router = express.Router();

// Therapist authentication
router.post(
  "/therapist/register",
  upload.single("profileImage"),
  registerTherapist
);

router.post("/therapist/login", loginTherapist);

// Client authentication
router.post("/client/register", registerClient);
router.post("/client/login", loginClient);

// Current logged-in user
router.get("/me", protect, getCurrentUser);

export default router;
