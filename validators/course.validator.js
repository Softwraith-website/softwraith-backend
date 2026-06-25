export const createCourseSchema = {
  title: { required: true, minLength: 3, maxLength: 120, label: "Title" },
  description: { required: true, minLength: 10, label: "Description" },
  price: { isNumber: true, min: 0, label: "Price" },
};

export const updateCourseSchema = {
  title: { minLength: 3, maxLength: 120, label: "Title" },
  description: { minLength: 10, label: "Description" },
  price: { isNumber: true, min: 0, label: "Price" },
};
