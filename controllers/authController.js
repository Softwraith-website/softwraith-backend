import * as authService from "../services/authService.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerUser = async (req, res, next) => {
  try {
    const payload = await authService.register(req.body);
    res.cookie("token", payload.token, COOKIE_OPTIONS);
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const payload = await authService.login(req.body);
    res.cookie("token", payload.token, COOKIE_OPTIONS);
    res.json(payload);
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = (req, res) => {
  res.json(authService.getMe(req.user));
};

export const forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword({
      token: req.params.token,
      password: req.body.password,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const result = await authService.changePassword(req.user._id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.json({ message: "Logged out successfully" });
};
