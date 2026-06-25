export const createLectureSchema = {
  courseId: { required: true, label: "Course" },
  title: { required: true, minLength: 2, maxLength: 160, label: "Title" },
  videoUrl: { required: true, label: "Video URL" },
};

export const updateLectureSchema = {
  title: { minLength: 2, maxLength: 160, label: "Title" },
};
