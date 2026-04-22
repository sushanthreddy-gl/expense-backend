// src/services/groupService.js
import Group from "../models/Group.js";
import User from "../models/User.js";
import Expense from "../models/Expense.js";
import Settlement from "../models/Settlement.js";

/* -----------------------------
   Create Group
----------------------------- */
export const createGroupService = async ({ name, members, createdBy }) => {
  if (!name.trim()) throw new Error("GROUP_NAME_REQUIRED");
  if (!Array.isArray(members) || members.length < 2) throw new Error("MIN_MEMBERS_REQUIRED");

  const users = await User.find({ _id: { $in: members } });
  if (users.length !== members.length) throw new Error("INVALID_MEMBERS");

  const group = await Group.create({ name, members, createdBy });
  return group;
};

/* -----------------------------
   Get User Groups
----------------------------- */
export const getUserGroupsService = async (userId) => {
  const groups = await Group.find({ members: userId }).populate("members", "username email");
  return groups;
};

/* -----------------------------
   Get Single Group with Expenses
----------------------------- */
export const getGroupService = async (groupId) => {
  const group = await Group.findById(groupId).populate("members", "username email");
  if (!group) throw new Error("GROUP_NOT_FOUND");

  const expenses = await Expense.find({ groupId })
    .populate("paidBy participants", "username email")
    .sort({ createdAt: -1 });

  return { ...group.toObject(), expenses };
};

/* -----------------------------
   Update Group
----------------------------- */
export const updateGroupService = async (group, { name, membersToAdd }) => {
  if (name !== undefined) {
    if (!name.trim()) throw new Error("GROUP_NAME_EMPTY");
    group.name = name;
  }

  if (Array.isArray(membersToAdd) && membersToAdd.length > 0) {
    membersToAdd.forEach(id => {
      if (!group.members.includes(id)) group.members.push(id);
    });
  }

  await group.save();
  await group.populate("members", "username email");
  return group;
};

/* -----------------------------
   Delete Group
----------------------------- */
export const deleteGroupService = async (group) => {
  const groupId = group._id;

  await Expense.deleteMany({ groupId });
  await Settlement.deleteMany({ groupId });

  await group.deleteOne();
  return true;
};
