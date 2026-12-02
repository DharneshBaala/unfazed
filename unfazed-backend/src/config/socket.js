import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Therapist from "../models/Therapist.js";
import Client from "../models/Client.js";

let io;


export const initializeSocket = (httpServer) => {
  const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL,
  ].filter(Boolean);

  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Keep your existing authentication middleware and connection logic below.


  // Authenticate every Socket.IO connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token || !process.env.JWT_SECRET) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      let user;

      if (decoded.role === "therapist") {
        user = await Therapist.findById(decoded.id);

        if (user?.accountStatus === "suspended") {
          return next(new Error("Account suspended"));
        }
      } else if (decoded.role === "client") {
        user = await Client.findById(decoded.id);

        if (user?.accountStatus === "inactive") {
          return next(new Error("Account inactive"));
        }
      } else {
        return next(new Error("Invalid user role"));
      }

      if (!user) {
        return next(new Error("User account not found"));
      }

      socket.user = user;
      socket.userRole = decoded.role;

      next();
    } catch (error) {
      next(new Error("Invalid or expired authentication token"));
    }
  });

 io.on("connection", (socket) => {
  const userRoom = `${socket.userRole}:${socket.user._id.toString()}`;

  socket.join(userRoom);

  console.log(
    `${socket.userRole} connected to room:`,
    userRoom
  );

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
