import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import courseRoutes from "./routes/course.routes.js";
import lectureRoutes from "./routes/lecture.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";


// Load env variables
dotenv.config();

// Initialize app
const app = express();

// --------------------
// Global Middlewares
// --------------------
app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://softwraith.com",
      "https://www.softwraith.com",
    ],
    credentials: true,
  })
);

// --------------------
// Database Connection
// --------------------
connectDB();

// --------------------
// Routes
// --------------------
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "Backend is healthy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/enroll", enrollmentRoutes);

// --------------------
// Server Listener
// --------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Softwraith backend running on port ${PORT}`);
});
