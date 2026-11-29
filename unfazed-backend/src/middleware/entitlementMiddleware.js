
import { canAccess } from "../services/entitlementService.js";
import Client from "../models/Client.js";

export const requireEntitlement = (featureKey) => {
  return async (req, res, next) => {
    try {
      let therapistId;

      if (req.userRole === "therapist") {
        therapistId = req.user._id;
      } else if (req.userRole === "client") {
        const client = await Client.findById(req.user._id).select(
          "therapist"
        );

        if (!client || !client.therapist) {
          return res.status(403).json({
            success: false,
            message: "Assigned therapist not found",
          });
        }

        therapistId = client.therapist;
      } else {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      const allowed = await canAccess(therapistId, featureKey);

      console.log("MIDDLEWARE DEBUG:", {
        userRole: req.userRole,
        therapistId: therapistId.toString(),
        featureKey,
        allowed,
      });

      if (!allowed) {
        return res.status(403).json({
          success: false,
          code: "UPGRADE_REQUIRED",
          message:
            "Please upgrade the therapist's subscription to access this feature.",
          feature: featureKey,
        });
      }

      next();
    } catch (error) {
      console.error("Entitlement middleware error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to verify feature access",
      });
    }
  };
};
