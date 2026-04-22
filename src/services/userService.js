// src/services/userService.js
import User from "../models/User.js";

/**
 * Search users by username (case-insensitive)
 * @param {string} query
 * @returns {Promise<Array>}
 */
export const searchUsersService = async (query) => {
  if (!query.trim()) return [];

  const users = await User.find({
    username: { $regex: query, $options: "i" }
  }).select("_id username email avatarUrl");

  return users;
};
