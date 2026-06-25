import fs from "fs";
import path from "path";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { toSafeUser } from "../utils/authResponse.js";

export const getProfile = async (userId) => {
  const user = await User.findById(userId).lean();
  if (!user) throw new ApiError(404, "User not found");
  return { user: toSafeUser(user) };
};

export const updateProfile = async (userId, { name, bio }) => {
  const updates = {};
  if (name !== undefined) {
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 80)
      throw new ApiError(400, "Name must be between 2 and 80 characters");
    updates.name = trimmed;
  }
  if (bio !== undefined) {
    if (bio.length > 300) throw new ApiError(400, "Bio must be 300 characters or less");
    updates.bio = bio.trim();
  }

  const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).lean();
  if (!user) throw new ApiError(404, "User not found");
  return { user: toSafeUser(user), message: "Profile updated successfully" };
};

export const uploadAvatar = async (userId, { file, fileName }) => {
  if (!file || !fileName) throw new ApiError(400, "File and fileName are required");

  let avatarUrl;

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET) {
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/upload`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file,
            upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
            public_id: `avatars/${userId}`,
            overwrite: true,
          }),
        }
      );
      const data = await response.json();
      if (data.secure_url) avatarUrl = data.secure_url;
    } catch {
      // fall through to local storage
    }
  }

  if (!avatarUrl) {
    const matches = file.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches) throw new ApiError(400, "Invalid base64 file format");

    const ext = fileName.split(".").pop().replace(/[^a-z]/gi, "").toLowerCase() || "jpg";
    const uploadsDir = path.join(process.cwd(), "public", "uploads", "avatars");
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const safeFile = `${userId}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, safeFile), Buffer.from(matches[2], "base64"));
    avatarUrl = `/uploads/avatars/${safeFile}`;
  }

  const user = await User.findByIdAndUpdate(userId, { avatar: avatarUrl }, { new: true }).lean();
  if (!user) throw new ApiError(404, "User not found");
  return { user: toSafeUser(user), message: "Avatar updated successfully" };
};
