import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import { ApiError } from "../utils/ApiError.js";

export const enroll = async (userId, courseId) => {
  const course = await Course.findOne({ _id: courseId, isPublished: true });
  if (!course) throw new ApiError(404, "Published course not found");

  if (course.price > 0)
    throw new ApiError(400, "Payment is required for this course. Please enroll via checkout.");

  try {
    return await Enrollment.create({ userId, courseId });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(400, "Already enrolled in this course");
    throw err;
  }
};

export const getMyCourses = async (userId) => {
  const enrollments = await Enrollment.find({ userId })
    .populate("courseId")
    .sort({ createdAt: -1 });
  return enrollments.filter((e) => e.courseId);
};

export const markComplete = async (userId, enrollmentId, lectureId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollmentId, userId });
  if (!enrollment) throw new ApiError(404, "Enrollment not found");

  const lecture = await Lecture.findOne({ _id: lectureId, courseId: enrollment.courseId });
  if (!lecture) throw new ApiError(404, "Lecture not found in this course");

  if (!enrollment.completedLectures.includes(lectureId)) {
    enrollment.completedLectures.push(lectureId);
  }

  const total = await Lecture.countDocuments({ courseId: enrollment.courseId });
  enrollment.progress = total > 0
    ? Math.round((enrollment.completedLectures.length / total) * 100)
    : 0;

  if (enrollment.progress === 100) enrollment.completedAt = new Date();
  else enrollment.completedAt = undefined;

  await enrollment.save();
  return {
    progress: enrollment.progress,
    completedLectures: enrollment.completedLectures,
    completedAt: enrollment.completedAt,
  };
};

export const markIncomplete = async (userId, enrollmentId, lectureId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollmentId, userId });
  if (!enrollment) throw new ApiError(404, "Enrollment not found");

  enrollment.completedLectures = enrollment.completedLectures.filter(
    (id) => id.toString() !== lectureId
  );

  const total = await Lecture.countDocuments({ courseId: enrollment.courseId });
  enrollment.progress = total > 0
    ? Math.round((enrollment.completedLectures.length / total) * 100)
    : 0;
  enrollment.completedAt = undefined;

  await enrollment.save();
  return {
    progress: enrollment.progress,
    completedLectures: enrollment.completedLectures,
  };
};

export const getProgress = async (userId, enrollmentId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollmentId, userId }).populate("courseId");
  if (!enrollment) throw new ApiError(404, "Enrollment not found");

  const total = await Lecture.countDocuments({ courseId: enrollment.courseId._id });
  return {
    enrollment,
    totalLectures: total,
    completedCount: enrollment.completedLectures.length,
    progress: enrollment.progress,
  };
};
