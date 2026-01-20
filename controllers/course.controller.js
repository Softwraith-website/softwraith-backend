import Course from "../models/course.model.js";

/**
 * @route   POST /api/courses
 * @desc    Create course (ADMIN)
 */
export const createCourse = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Course title required" });
    }

    const exists = await Course.findOne({ title });
    if (exists) {
      return res.status(400).json({ message: "Course already exists" });
    }

    const course = await Course.create({
      title,
      description,
      createdBy: req.user.id
    });

    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @route   GET /api/courses
 * @desc    Get all courses
 */
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
