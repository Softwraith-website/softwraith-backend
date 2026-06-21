import { emailPattern } from "../middlewares/validate.js";

export const registerSchema = {
  name: { required: true, minLength: 2, maxLength: 80, label: "Name" },
  email: {
    required: true,
    pattern: emailPattern,
    patternMessage: "Enter a valid email address",
    label: "Email",
  },
  password: { required: true, minLength: 8, maxLength: 128, label: "Password" },
};

export const loginSchema = {
  email: {
    required: true,
    pattern: emailPattern,
    patternMessage: "Enter a valid email address",
    label: "Email",
  },
  password: { required: true, label: "Password" },
};

export const forgotPasswordSchema = {
  email: {
    required: true,
    pattern: emailPattern,
    patternMessage: "Enter a valid email address",
    label: "Email",
  },
};

export const resetPasswordSchema = {
  password: { required: true, minLength: 8, maxLength: 128, label: "Password" },
};

export const changePasswordSchema = {
  currentPassword: { required: true, label: "Current Password" },
  newPassword: { required: true, minLength: 8, maxLength: 128, label: "New Password" },
};
