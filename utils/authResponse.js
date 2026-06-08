import { generateToken } from "./generateToken.js";

export const toSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
});

export const authPayload = (user) => ({
  user: toSafeUser(user),
  token: generateToken(user),
});
