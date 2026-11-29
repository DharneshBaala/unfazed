
import express from "express";

import {
  getMyNotes,
  createNote,
  getTherapistNotes,
  updateNote,
} from "../controllers/noteController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Client: View shared notes
router.get(
  "/my-notes",
  authorizeRoles("client"),
  getMyNotes
);

// Therapist: Create notes
router.post(
  "/",
  authorizeRoles("therapist"),
  createNote
);

// Therapist: Update an existing note
router.put(
  "/:id",
  authorizeRoles("therapist"),
  updateNote
);

// Therapist: View their notes
router.get(
  "/therapist-notes",
  authorizeRoles("therapist"),
  getTherapistNotes
);

export default router;
