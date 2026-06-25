import * as lectureService from "../services/lectureService.js";

export const getLectures = async (req, res, next) => {
  try {
    const lectures = await lectureService.getByCourse(req.params.courseId, req.user);
    res.json(lectures);
  } catch (err) { next(err); }
};

export const addLecture = async (req, res, next) => {
  try {
    const lecture = await lectureService.create(req.body);
    res.status(201).json(lecture);
  } catch (err) { next(err); }
};

export const updateLecture = async (req, res, next) => {
  try {
    const lecture = await lectureService.update(req.params.id, req.body);
    res.json(lecture);
  } catch (err) { next(err); }
};

export const deleteLecture = async (req, res, next) => {
  try {
    await lectureService.remove(req.params.id);
    res.json({ message: "Lecture deleted" });
  } catch (err) { next(err); }
};
