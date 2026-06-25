import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";
import { ApiError } from "../utils/ApiError.js";

export const getByCourse = async (courseId, user) => {
  const isAdmin = user.role === "admin" || user.role === "superadmin";
  if (!isAdmin) {
    const enrollment = await Enrollment.findOne({ userId: user._id, courseId });
    if (!enrollment) throw new ApiError(403, "Enroll in this course to access lectures");
  }
  return Lecture.find({ courseId }).sort({ order: 1 });
};

export const create = async ({ courseId, title, description, videoUrl, order }) => {
  if (!courseId || !title || !videoUrl)
    throw new ApiError(400, "Course, title, and video URL are required");
  return Lecture.create({ courseId, title, description, videoUrl, order: Number(order) || 1 });
};

export const update = async (id, body) => {
  const lecture = await Lecture.findById(id);
  if (!lecture) throw new ApiError(404, "Lecture not found");
  const { title, description, videoUrl, order } = body;
  if (title !== undefined) lecture.title = title;
  if (description !== undefined) lecture.description = description;
  if (videoUrl !== undefined) lecture.videoUrl = videoUrl;
  if (order !== undefined) lecture.order = Number(order) || lecture.order;
  return lecture.save();
};

export const remove = async (id) => {
  const lecture = await Lecture.findById(id);
  if (!lecture) throw new ApiError(404, "Lecture not found");
  await lecture.deleteOne();
};
