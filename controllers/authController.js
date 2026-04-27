import User from "../models/User.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { OAuth2Client } from "google-auth-library";

dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = async (req, res) => {
  try {
    const { username, email, password, skill, location } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");

    const newUser = await User.create({
      username,
      email: normalizedEmail,
      password: hashedPassword,
      skill,
      location
    });

    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email
      },
      token
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Server error"
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const hashedPassword = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");

    if (user.password !== hashedPassword) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      user,
      token
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token missing" });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase();
    const name = payload?.name || "google-user";

    if (!email) {
      return res.status(400).json({ message: "Google payload missing email" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      const usernameBase =
        name.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || "googleuser";
      let username = usernameBase;
      let suffix = 1;

      while (await User.findOne({ username })) {
        username = `${usernameBase}${suffix}`;
        suffix += 1;
      }

      user = await User.create({
        username,
        email,
        password: "google-auth"
      });
    }

    const jwtToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Google login successful",
      user,
      token: jwtToken
    });
  } catch (err) {
    console.log("GOOGLE ERROR:", err);

    const lowerMessage = String(err?.message || "").toLowerCase();
    if (lowerMessage.includes("token used too late")) {
      return res.status(401).json({ message: "Google token expired. Please try again." });
    }
    if (lowerMessage.includes("wrong number of segments")) {
      return res.status(401).json({ message: "Invalid Google token." });
    }

    res.status(500).json({ message: "Google login failed" });
  }
};
