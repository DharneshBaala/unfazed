
import express from "express";

import {
  loginAdmin,
  getAdminDashboard,
  getPendingTherapists,
  getTherapistApplication,
  approveTherapist,
  rejectTherapist,
  getApprovedTherapists,
  getInactiveTherapists,
  updateTherapistStatus,
  updateTherapistProfileImage,
  getAdminClients,
  updateClientStatus,
  assignTherapistToClient,
  removeTherapist,
  getAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ADMIN LOGIN
router.post("/login", loginAdmin);

// Protect all routes below
router.use(protect);
router.use(authorizeRoles("admin"));

// ADMIN DASHBOARD
router.get("/dashboard", getAdminDashboard);
router.get("/profile", getAdminProfile);
router.put("/change-password", changeAdminPassword);

// THERAPIST MANAGEMENT
router.get("/therapists/pending", getPendingTherapists);
router.get("/therapists/approved", getApprovedTherapists);
router.get("/therapists/inactive", getInactiveTherapists);

// Upload or update therapist profile photo
router.post(
  "/therapists/:id/profile-image",
  upload.single("profileImage"),
  updateTherapistProfileImage
);

router.get("/therapists/:id", getTherapistApplication);

router.put("/therapists/:id/approve", approveTherapist);
router.put("/therapists/:id/reject", rejectTherapist);
router.put("/therapists/:id/remove", removeTherapist);
router.put("/therapists/:id/status", updateTherapistStatus);

// CLIENT MANAGEMENT
router.get("/clients", getAdminClients);
router.put("/clients/:id/status", updateClientStatus);

// ASSIGN THERAPIST TO CLIENT
router.put(
  "/clients/:id/assign-therapist",
  assignTherapistToClient
);


export default router;
