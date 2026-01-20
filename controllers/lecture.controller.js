import Lecture from "../models/lecture.model.js";
import Course from "../models/course.model.js";

// CREATE lecture (admin)
export const createLecture = async (req, res) => {
  try {
    const { title, description, courseId, videoUrl } = req.body;

    if (!title || !courseId || !videoUrl) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const lecture = await Lecture.create({
      title,
      description,
      videoUrl,
      course: courseId,
    });

    res.status(201).json(lecture);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create lecture" });
  }
};

// GET lectures of a course
export const getLecturesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const lectures = await Lecture.find({ course: courseId });
    res.json(lectures);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch lectures" });
  }
};
