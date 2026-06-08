import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";

const courseFields = [
  "title",
  "slug",
  "description",
  "thumbnail",
  "price",
  "category",
  "syllabusUrl",
  "duration",
  "level",
  "isPublished",
];

const pickCoursePayload = (body) => {
  const payload = {};
  for (const field of courseFields) {
    if (body[field] !== undefined) payload[field] = body[field];
  }
  if (payload.price !== undefined) payload.price = Number(payload.price) || 0;
  return payload;
};

// GET ALL COURSES (Public)
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isPublished: true });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE COURSE
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE COURSE (Admin)
export const createCourse = async (req, res) => {
  try {
    const payload = pickCoursePayload(req.body);

    if (!payload.title || !payload.description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const course = await Course.create({
      ...payload,
      createdBy: req.user._id,
    });

    res.status(201).json(course);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE COURSE (Admin)
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    Object.assign(course, pickCoursePayload(req.body));
    await course.save();

    res.json(course);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE COURSE (Admin)
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    await Promise.all([
      Lecture.deleteMany({ courseId: course._id }),
      Enrollment.deleteMany({ courseId: course._id }),
      course.deleteOne(),
    ]);

    res.json({ message: "Course deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
