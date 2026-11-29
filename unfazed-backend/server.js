
import "dotenv/config";
import http from "http";
import cron from "node-cron";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { initializeSocket } from "./src/config/socket.js";
import { sendAppointmentReminders } from "./src/services/reminderService.js";
import { expireClientPackages } from "./src/services/packageExpiryService.js";

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);

initializeSocket(httpServer);



const startServer = async () => {
  try {
    await connectDB();

    // Run appointment reminder checks every 5 minutes
    cron.schedule("*/5 * * * *", async () => {
      console.log("Checking upcoming appointments...");
      await sendAppointmentReminders();
    });

    console.log("Appointment reminder scheduler started.");

    // Check expired client packages every hour
    cron.schedule("0 * * * *", async () => {
      console.log("Checking expired client packages...");
      await expireClientPackages();
    });

    console.log("Package expiry scheduler started.");

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup error:", error);
    process.exit(1);
  }
};

startServer();
