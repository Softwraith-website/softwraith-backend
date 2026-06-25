import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";
import { ApiError } from "../utils/ApiError.js";

const ALLOWED_FIELDS = [
  "title", "slug", "description", "thumbnail", "price",
  "category", "syllabusUrl", "duration", "level", "isPublished",
];

const pickPayload = (body) => {
  const p = {};
  for (const f of ALLOWED_FIELDS) {
    if (body[f] !== undefined) p[f] = body[f];
  }
  if (p.price !== undefined) p.price = Number(p.price) || 0;
  return p;
};

export const listPublished = async ({ search, category, level } = {}) => {
  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (level) filter.level = level;
  if (search) filter.$or = [
    { title: { $regex: search, $options: "i" } },
    { description: { $regex: search, $options: "i" } },
  ];
  return Course.find(filter).sort({ createdAt: -1 });
};

export const getById = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  return course;
};

export const create = async (body, userId) => {
  const payload = pickPayload(body);
  if (!payload.title || !payload.description)
    throw new ApiError(400, "Title and description are required");
  return Course.create({ ...payload, createdBy: userId });
};

export const update = async (id, body) => {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  Object.assign(course, pickPayload(body));
  return course.save();
};

export const remove = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  await Promise.all([
    Lecture.deleteMany({ courseId: course._id }),
    Enrollment.deleteMany({ courseId: course._id }),
    course.deleteOne(),
  ]);
};
