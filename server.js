import express from "express";
import dotenv from "dotenv";
import contactRoutes from "./routes/contact.routes.js";
import courseRoutes from "./routes/course.routes.js";
import lectureRoutes from "./routes/lecture.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";



import cors from "cors";
import connectDB from "./config/db.js";

dotenv.config();
const app = express();

import authRoutes from "./routes/auth.routes.js";




// Middlewares
app.use(cors());
app.use(express.json());

// Connect DB
connectDB();

// Test Route
app.get("/", (req, res) => {
  res.send("Softwraith Backend Running...");
});

// Server Listen
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});


app.use("/api/auth", authRoutes);

app.use("/api/contact", contactRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/enroll", enrollmentRoutes);


