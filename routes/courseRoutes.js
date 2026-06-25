import express from "express";
import {
  getCourses, getCourseById, createCourse, updateCourse, deleteCourse,
} from "../controllers/courseController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { createCourseSchema, updateCourseSchema } from "../validators/course.validator.js";

const router = express.Router();

router.get("/", getCourses);
router.get("/:id", getCourseById);

router.post("/", protect, adminOnly, validate(createCourseSchema), createCourse);
router.put("/:id", protect, adminOnly, validate(updateCourseSchema), updateCourse);
router.delete("/:id", protect, adminOnly, deleteCourse);

export default router;
