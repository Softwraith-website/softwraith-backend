import jwt from "jsonwebtoken";

export const generateToken = (user) => {
  const payload = {
    id: String(user._id || user.id || user),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};
