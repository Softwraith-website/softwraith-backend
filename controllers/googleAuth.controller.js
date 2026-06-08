import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { authPayload } from "../utils/authResponse.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token missing" });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { name, email, picture } = ticket.getPayload();

    let user = await User.findOne({ email });

    if (user && user.status === "suspended") {
      return res.status(403).json({ message: "Your account is suspended" });
    }

    if (!user) {
      user = await User.create({
        name,
        email,
        avatar: picture,
      });
    }

    res.json(authPayload(user));
  } catch (err) {
    res.status(401).json({ message: "Google authentication failed" });
  }
};
