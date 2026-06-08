import express from "express";
import {
  enrollCourse,
  getMyCourses,
  markLectureComplete,
  markLectureIncomplete,
  getCourseProgress,
} from "../controllers/enrollmentController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ENROLL
router.post("/", protect, enrollCourse);

// MY COURSES
router.get("/mycourses", protect, getMyCourses);

// PROGRESS
router.post("/progress/:enrollmentId/complete/:lectureId", protect, markLectureComplete);
router.delete("/progress/:enrollmentId/complete/:lectureId", protect, markLectureIncomplete);
router.get("/progress/:enrollmentId", protect, getCourseProgress);

export default router;

