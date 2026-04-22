// src/controllers/userController.js
import { searchUsersService } from "../services/userService.js";

export const searchUsers = async (req, res) => {
  try {
    const query = req.query.q || "";
    const users = await searchUsersService(query);
    res.json({ users });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Failed to search users" });
  }
};
