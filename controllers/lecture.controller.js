import Lecture from "../models/lecture.model.js";
import Course from "../models/course.model.js";

/**
 * @desc   Add a lecture to a course (Admin only)
 * @route  POST /api/lectures
 */
export const addLecture = async (req, res) => {
  try {
    const { title, description, courseId, videoUrl } = req.body;

    // ✅ Validate input
    if (!title || !description || !courseId || !videoUrl) {
      return res.status(400).json({
        message: "Title, description, course and video URL are required",
      });
    }

    // ✅ Validate course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // ✅ Create lecture
    const lecture = await Lecture.create({
      title,
      description,
      videoUrl,
      course: courseId,
      createdBy: req.user.id, // 👈 VERY IMPORTANT
    });

    res.status(201).json(lecture);
  } catch (error) {
    console.error("Add lecture error:", error);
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

    // optional: validate course exists
    const courseExists = await Course.findById(courseId);
    if (!courseExists) {
      return res.status(404).json({ message: "Course not found" });
    }

    const lectures = await Lecture.find({ course: courseId })
      .sort({ createdAt: 1 })
      .populate("createdBy", "name email"); // 👈 professional touch

    res.status(200).json(lectures);
  } catch (error) {
    console.error("Get lectures error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
