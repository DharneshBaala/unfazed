import express from "express";

import {
  createPackage,
  getMyPackages,
  updatePackage,
  togglePackageStatus,
  getAvailablePackages,
  getMyPurchasedPackages,
} from "../controllers/packageController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Therapist: Create a package
router.post(
  "/",
  protect,
  authorizeRoles("therapist"),
  createPackage
);

// Therapist: Get my packages
router.get(
  "/my-packages",
  protect,
  authorizeRoles("therapist"),
  getMyPackages
);

// Client: Get active packages from assigned therapist
router.get(
  "/available",
  protect,
  authorizeRoles("client"),
  getAvailablePackages
);

// Client: Get my purchased packages
router.get(
  "/my-purchases",
  protect,
  authorizeRoles("client"),
  getMyPurchasedPackages
);

// Therapist: Update a package
router.put(
  "/:id",
  protect,
  authorizeRoles("therapist"),
  updatePackage
);

// Therapist: Activate or deactivate a package
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("therapist"),
  togglePackageStatus
);

export default router;