import express from "express";
import { addLecture, deleteLecture, getLectures, updateLecture } from "../controllers/lectureController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import { validate } from "../middlewares/validate.js";
import { createLectureSchema, updateLectureSchema } from "../validators/lecture.validator.js";

const router = express.Router();

router.get("/:courseId", protect, getLectures);

router.post("/", protect, adminOnly, validate(createLectureSchema), addLecture);
router.put("/:id", protect, adminOnly, validate(updateLectureSchema), updateLecture);
router.delete("/:id", protect, adminOnly, deleteLecture);

export default router;
