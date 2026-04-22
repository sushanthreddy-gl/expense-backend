// src/controllers/groupController.js
import {
  createGroupService,
  getUserGroupsService,
  getGroupService,
  updateGroupService,
  deleteGroupService
} from "../services/groupsService.js";

export const createGroup = async (req, res) => {
  try {
    const group = await createGroupService({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ group });
  } catch (err) {
    console.error("Create Group Error:", err);
    switch (err.message) {
      case "GROUP_NAME_REQUIRED":
        return res.status(400).json({ message: "Group name is required" });
      case "MIN_MEMBERS_REQUIRED":
        return res.status(400).json({ message: "Group must have at least 2 members" });
      case "INVALID_MEMBERS":
        return res.status(400).json({ message: "Some members are invalid" });
      default:
        return res.status(500).json({ message: "Failed to create group" });
    }
  }
};

export const getUserGroups = async (req, res) => {
  try {
    const groups = await getUserGroupsService(req.user._id);
    res.json({ groups });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const getGroup = async (req, res) => {
  try {
    const group = await getGroupService(req.params.id);
    res.json({ group });
  } catch (err) {
    console.error("Error fetching group:", err);
    res.status(err.message === "GROUP_NOT_FOUND" ? 404 : 500).json({ message: "Group not found" });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const updatedGroup = await updateGroupService(req.group, req.body);
    res.json({ message: "Group updated", group: updatedGroup });
  } catch (err) {
    console.error("Update Group Error:", err);
    res.status(err.message === "GROUP_NAME_EMPTY" ? 400 : 500).json({ message: "Server error" });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    await deleteGroupService(req.group);
    res.json({ message: "Group deleted successfully" });
  } catch (err) {
    console.error("Delete Group Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
