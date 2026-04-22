// src/controllers/authController.js
import { registerUser, loginUser } from "../services/authService.js";

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const result = await registerUser({ username, email, password });

    return res.status(201).json({ success: true, ...result });
    
  } catch (err) {
    console.error("register error:", err);

    if (err.message === "EMAIL_EXISTS")
      return res.status(400).json({ message: "Email already registered" });

    return res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const result = await loginUser({ email, password });

    return res.json({ success: true, ...result });

  } catch (err) {
    console.error("login error:", err);

    if (err.message === "INVALID_CREDENTIALS")
      return res.status(400).json({ message: "Invalid credentials" });

    return res.status(500).json({ message: "Server error" });
  }
};

export const me = async (req, res) => {
  try {
    return res.json({ success: true, user: req.user });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
