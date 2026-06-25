import * as courseService from "../services/courseService.js";

export const getCourses = async (req, res, next) => {
  try {
    const { search, category, level } = req.query;
    const courses = await courseService.listPublished({ search, category, level });
    res.json(courses);
  } catch (err) { next(err); }
};

export const getCourseById = async (req, res, next) => {
  try {
    const course = await courseService.getById(req.params.id);
    res.json(course);
  } catch (err) { next(err); }
};

export const createCourse = async (req, res, next) => {
  try {
    const course = await courseService.create(req.body, req.user._id);
    res.status(201).json(course);
  } catch (err) { next(err); }
};

export const updateCourse = async (req, res, next) => {
  try {
    const course = await courseService.update(req.params.id, req.body);
    res.json(course);
  } catch (err) { next(err); }
};

export const deleteCourse = async (req, res, next) => {
  try {
    await courseService.remove(req.params.id);
    res.json({ message: "Course deleted" });
  } catch (err) { next(err); }
};
