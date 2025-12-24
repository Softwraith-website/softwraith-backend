import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  createCourse,
  getAllCourses,
} from "../controllers/course.controller.js";

const router = express.Router();

// Public
router.get("/", getAllCourses);

// Admin only
router.post("/", authMiddleware, adminMiddleware, createCourse);

export default router;
