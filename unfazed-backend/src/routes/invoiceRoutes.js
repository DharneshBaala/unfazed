import express from "express";
import { downloadInvoice } from "../controllers/invoiceController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/:paymentId",
  protect,
  authorizeRoles("client"),
  downloadInvoice
);

export default router;
