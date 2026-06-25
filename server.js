import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

import { rateLimit, securityHeaders } from "./middlewares/securityMiddleware.js";
import { requestLogger } from "./middlewares/logger.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}

if (process.env.NODE_ENV !== "test") {
  connectDB();
}

const app = express();

app.use("/uploads", express.static(path.join(process.cwd(), "public", "uploads")));

app.set("trust proxy", 1);
app.use(securityHeaders);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

const allowedOrigins = [process.env.CLIENT_URL, "http://localhost:5173"].filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error("CORS not allowed"));
  },
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
app.use(requestLogger);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/enroll", enrollmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => res.json({ message: "Softwraith LMS API Running" }));

// Health checks (T1.10)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "softwraith-api", uptime: process.uptime() });
});

app.get("/api/health/db", async (req, res) => {
  const state = mongoose.connection.readyState;
  const states = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };
  if (state === 1) {
    res.json({ status: "ok", db: states[state] });
  } else {
    res.status(503).json({ status: "error", db: states[state] });
  }
});

// Graceful shutdown on SIGTERM
process.on("SIGTERM", async () => {
  console.log("SIGTERM received — closing server");
  await mongoose.connection.close();
  process.exit(0);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  process.exit(1);
});

// Error handling (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;
