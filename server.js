import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import { rateLimit, securityHeaders } from "./middlewares/securityMiddleware.js";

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
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "https://softwraith.com",
  "https://www.softwraith.com",
  "http://softwraith.com",
  "http://www.softwraith.com"
].filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error("CORS not allowed"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/enroll", enrollmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => {
  res.send("Softwraith LMS API Running");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "softwraith-api" });
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = process.env.NODE_ENV === "production" ? "Something went wrong" : err.message;
  console.error(err.stack);
  res.status(status).json({ message });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
