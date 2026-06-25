import * as userService from "../services/userService.js";

export const getProfile = async (req, res, next) => {
  try {
    const result = await userService.getProfile(req.user._id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const result = await userService.updateProfile(req.user._id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    const result = await userService.uploadAvatar(req.user._id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
