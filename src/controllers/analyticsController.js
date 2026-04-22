// controllers/analyticsController.js
import {
  computeUserGroupAnalytics,
  computeGroupCategoryAnalytics,
  computePersonalAnalytics,
  computePersonalCategoryAnalytics
} from "../services/analyticsService.js";

/* ---------------------------------------------------
   1) User Group Analytics
--------------------------------------------------- */
export const getUserGroupAnalytics = async (req, res) => {
  try {
    const userId = String(req.user._id);
    const analytics = await computeUserGroupAnalytics(userId);
    res.json({ analytics });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Failed to compute analytics" });
  }
};

/* ---------------------------------------------------
   2) Group Category Analytics
--------------------------------------------------- */
export const getGroupCategoryAnalytics = async (req, res) => {
  try {
    const { groupId } = req.params;
    if (!groupId) return res.status(400).json({ message: "groupId is required" });

    const analytics = await computeGroupCategoryAnalytics(groupId);
    res.json({ analytics });
  } catch (err) {
    console.error("getGroupCategoryAnalytics error:", err);
    res.status(500).json({ message: "Failed to fetch group category analytics" });
  }
};

/* ---------------------------------------------------
   3) Personal Analytics (Monthly)
--------------------------------------------------- */
export const getPersonalAnalytics = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const analytics = await computePersonalAnalytics(userId);
    res.json(analytics);
  } catch (err) {
    console.error("getPersonalAnalytics error:", err);
    res.status(500).json({ message: "Failed to fetch personal analytics" });
  }
};

/* ---------------------------------------------------
   4) Personal Category Analytics
--------------------------------------------------- */
export const getPersonalCategoryAnalytics = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const analytics = await computePersonalCategoryAnalytics(userId);
    res.json({ analytics });
  } catch (err) {
    console.error("getPersonalCategoryAnalytics error:", err);
    res.status(500).json({ message: "Failed to fetch personal category analytics" });
  }
};
