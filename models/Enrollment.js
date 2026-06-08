import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
  },
  progress: {
    type: Number,
    default: 0,
  },
  completedLectures: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Lecture",
  }],
  completedAt: {
    type: Date,
  },
}, { timestamps: true });

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model("Enrollment", enrollmentSchema);
