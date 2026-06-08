import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";

// ENROLL
export const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findOne({ _id: courseId, isPublished: true });
    if (!course) {
      return res.status(404).json({ message: "Published course not found" });
    }

    if (course.price > 0) {
      return res.status(400).json({ message: "Payment is required for this course. Please enroll via checkout." });
    }

    const enrollment = await Enrollment.create({
      userId: req.user._id,
      courseId,
    });

    res.status(201).json(enrollment);

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Already enrolled" });
    }
    res.status(500).json({ message: error.message });
  }
};

// GET MY COURSES
export const getMyCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      userId: req.user._id,
    }).populate("courseId").sort({ createdAt: -1 });

    res.json(enrollments.filter((item) => item.courseId));

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK LECTURE COMPLETE
export const markLectureComplete = async (req, res) => {
  try {
    const { enrollmentId, lectureId } = req.params;

    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      userId: req.user._id,
    });

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    // Check if lecture exists for this course
    const lecture = await Lecture.findOne({ _id: lectureId, courseId: enrollment.courseId });
    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found in this course" });
    }

    // Add to completed if not already there
    if (!enrollment.completedLectures.includes(lectureId)) {
      enrollment.completedLectures.push(lectureId);
    }

    // Calculate progress
    const totalLectures = await Lecture.countDocuments({ courseId: enrollment.courseId });
    enrollment.progress = totalLectures > 0 
      ? Math.round((enrollment.completedLectures.length / totalLectures) * 100) 
      : 0;

    if (enrollment.progress === 100) {
      enrollment.completedAt = new Date();
    } else {
      enrollment.completedAt = undefined;
    }

    await enrollment.save();
    res.json({
      message: "Lecture marked complete",
      progress: enrollment.progress,
      completedLectures: enrollment.completedLectures,
      completedAt: enrollment.completedAt,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK LECTURE INCOMPLETE
export const markLectureIncomplete = async (req, res) => {
  try {
    const { enrollmentId, lectureId } = req.params;

    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      userId: req.user._id,
    });

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    // Remove from completed
    enrollment.completedLectures = enrollment.completedLectures.filter(
      (id) => id.toString() !== lectureId
    );

    // Calculate progress
    const totalLectures = await Lecture.countDocuments({ courseId: enrollment.courseId });
    enrollment.progress = totalLectures > 0 
      ? Math.round((enrollment.completedLectures.length / totalLectures) * 100) 
      : 0;

    enrollment.completedAt = undefined;

    await enrollment.save();
    res.json({
      message: "Lecture marked incomplete",
      progress: enrollment.progress,
      completedLectures: enrollment.completedLectures,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET COURSE PROGRESS DETAIL
export const getCourseProgress = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      userId: req.user._id,
    }).populate("courseId");

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    const totalLectures = await Lecture.countDocuments({ courseId: enrollment.courseId._id });

    res.json({
      enrollment,
      totalLectures,
      completedCount: enrollment.completedLectures.length,
      progress: enrollment.progress,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
