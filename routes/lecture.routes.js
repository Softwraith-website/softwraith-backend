import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  addLecture,
  getLecturesByCourse,
} from "../controllers/lecture.controller.js";

const router = express.Router();

router.get("/:courseId", authMiddleware, getLecturesByCourse);
router.post("/", authMiddleware, adminMiddleware, addLecture);

export default router;
