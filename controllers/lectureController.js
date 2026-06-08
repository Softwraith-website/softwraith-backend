import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";

// ADD LECTURE (Admin)
export const addLecture = async (req, res) => {
  try {
    const { courseId, title, description, videoUrl, order } = req.body;

    if (!courseId || !title || !videoUrl) {
      return res.status(400).json({ message: "Course, title, and video URL are required" });
    }

    const lecture = await Lecture.create({
      courseId,
      title,
      description,
      videoUrl,
      order: Number(order) || 1,
    });

    res.status(201).json(lecture);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) return res.status(404).json({ message: "Lecture not found" });

    const { title, description, videoUrl, order } = req.body;
    if (title !== undefined) lecture.title = title;
    if (description !== undefined) lecture.description = description;
    if (videoUrl !== undefined) lecture.videoUrl = videoUrl;
    if (order !== undefined) lecture.order = Number(order) || lecture.order;

    await lecture.save();
    res.json(lecture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) return res.status(404).json({ message: "Lecture not found" });

    await lecture.deleteOne();
    res.json({ message: "Lecture deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET LECTURES BY COURSE
export const getLectures = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      const enrollment = await Enrollment.findOne({
        userId: req.user._id,
        courseId: req.params.courseId,
      });

      if (!enrollment) {
        return res.status(403).json({ message: "Enroll in this course to access lectures" });
      }
    }

    const lectures = await Lecture.find({
      courseId: req.params.courseId,
    }).sort({ order: 1 });

    res.json(lectures);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
