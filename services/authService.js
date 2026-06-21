import crypto from "crypto";
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { toSafeUser } from "../utils/authResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { sendEmail, passwordResetEmail } from "../utils/sendEmail.js";

/**
 * Register a new user with email + password.
 * Returns { user, token }.
 */
export const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password });

  // Reload without select:false fields
  const safeUser = await User.findById(user._id).lean();
  const token = generateToken(safeUser);
  return { user: toSafeUser(safeUser), token };
};

/**
 * Authenticate user with email + password.
 * Returns { user, token }.
 */
export const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");

  if (user.status === "suspended") throw new ApiError(403, "Your account has been suspended");

  if (!user.password) throw new ApiError(400, "This account uses Google sign-in. Please login with Google.");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, "Invalid email or password");

  user.lastLoginAt = new Date();
  await user.save({ validateModifiedOnly: true });

  const token = generateToken(user);
  return { user: toSafeUser(user), token };
};

/**
 * Initiate password reset — generates token and sends email.
 */
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password +resetPasswordToken +resetPasswordExpires");
  if (!user) throw new ApiError(404, "No account found with that email address");

  if (!user.password) throw new ApiError(400, "This account was registered with Google sign-in");

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateModifiedOnly: true });

  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetUrl = `${clientUrl}/reset-password/${resetToken}`;
  const emailTemplate = passwordResetEmail(user.name, resetUrl);

  await sendEmail({ to: user.email, subject: emailTemplate.subject, html: emailTemplate.html });

  return { message: `Password reset email sent to ${user.email}` };
};

/**
 * Complete password reset using the token from the email link.
 */
export const resetPassword = async ({ token, password }) => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) throw new ApiError(400, "Password reset token is invalid or has expired");

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return { message: "Password reset successfully. You can now login." };
};

/**
 * Change password for an authenticated user.
 */
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  if (!user.password) throw new ApiError(400, "Password change is not available for Google sign-in accounts");

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(401, "Current password is incorrect");

  user.password = newPassword;
  await user.save();

  return { message: "Password changed successfully" };
};

/**
 * Return the authenticated user's safe profile.
 */
export const getMe = (user) => ({ user: toSafeUser(user) });
