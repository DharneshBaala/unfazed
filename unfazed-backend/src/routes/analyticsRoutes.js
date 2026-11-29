
import express from "express";

import { getTherapistDashboard } from "../controllers/analyticsController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  requireEntitlement,
} from "../middleware/entitlementMiddleware.js";

const router = express.Router();

router.get(
  "/therapist/dashboard",
  protect,
  authorizeRoles("therapist"),
  requireEntitlement("analytics"),
  getTherapistDashboard
);

export default router;
