import Lecture from "../models/lecture.model.js";
import Course from "../models/course.model.js";

/**
 * @desc   Add a lecture to a course (Admin only)
 * @route  POST /api/lectures
 */
export const addLecture = async (req, res) => {
  try {
    const { title, courseId, videoUrl } = req.body;

    if (!title || !courseId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const lecture = await Lecture.create({
      title,
      course: courseId,
      videoUrl: videoUrl || "",
    });

    res.status(201).json(lecture);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc   Get all lectures for a course
 * @route  GET /api/lectures/:courseId
 */
export const getLecturesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const lectures = await Lecture.find({ course: courseId }).sort({
      createdAt: 1,
    });

    res.status(200).json(lectures);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
