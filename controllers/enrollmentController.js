import * as enrollmentService from "../services/enrollmentService.js";

export const enrollCourse = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.enroll(req.user._id, req.body.courseId);
    res.status(201).json(enrollment);
  } catch (err) { next(err); }
};

export const getMyCourses = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getMyCourses(req.user._id);
    res.json(enrollments);
  } catch (err) { next(err); }
};

export const markLectureComplete = async (req, res, next) => {
  try {
    const result = await enrollmentService.markComplete(
      req.user._id, req.params.enrollmentId, req.params.lectureId
    );
    res.json({ message: "Lecture marked complete", ...result });
  } catch (err) { next(err); }
};

export const markLectureIncomplete = async (req, res, next) => {
  try {
    const result = await enrollmentService.markIncomplete(
      req.user._id, req.params.enrollmentId, req.params.lectureId
    );
    res.json({ message: "Lecture marked incomplete", ...result });
  } catch (err) { next(err); }
};

export const getCourseProgress = async (req, res, next) => {
  try {
    const result = await enrollmentService.getProgress(req.user._id, req.params.enrollmentId);
    res.json(result);
  } catch (err) { next(err); }
};
