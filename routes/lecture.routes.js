import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  createLecture,
  getLectures,
} from "../controllers/lecture.controller.js";

const router = express.Router();

router.get("/", getLectures);
router.post("/", authMiddleware, adminMiddleware, createLecture);

export default router;
