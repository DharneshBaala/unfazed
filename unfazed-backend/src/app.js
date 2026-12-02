import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./routes/authRoutes.js";
import schedulingRoutes from "./routes/schedulingRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import therapistRoutes from "./routes/therapistRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

import { handlePaymentWebhook } from "./controllers/paymentController.js";

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Razorpay webhook must receive the original raw request body
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handlePaymentWebhook
);

// Parse JSON for all other routes
app.use(express.json());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Main route
app.get("/", (req, res) => {
  res.send("Welcome to Unfazed API");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Unfazed server is running",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Scheduling routes
app.use("/api/scheduling", schedulingRoutes);

// Client routes
app.use("/api/clients", clientRoutes);

// Therapist routes
app.use("/api/therapists", therapistRoutes);

// Messaging routes
app.use("/api/messages", messageRoutes);

// Notes routes
app.use("/api/notes", noteRoutes);

// Payment routes
app.use("/api/payments", paymentRoutes);

// Package routes
app.use("/api/packages", packageRoutes);

// Invoice routes
app.use("/api/invoices", invoiceRoutes);

// Analytics routes
app.use("/api/analytics", analyticsRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Subscription routes
app.use("/api/subscriptions", subscriptionRoutes);

export default app;


