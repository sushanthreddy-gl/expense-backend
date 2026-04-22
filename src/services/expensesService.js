// src/services/expenseService.js
import Expense from "../models/Expense.js";
import Group from "../models/Group.js";
import { suggestCategory } from "../utils/aiStub.js";

/* -----------------------------
   Create Expense
----------------------------- */
export const createExpenseService = async ({ amount, paidBy, participants, description, type, groupId, attachmentUrl, date, userId }) => {
  date = date ? new Date(date) : new Date();

  if (!amount || !description) throw new Error("MISSING_FIELDS");

  if (type === "group") {
    if (!groupId) throw new Error("GROUP_ID_REQUIRED");
    if (!paidBy || !participants || participants.length === 0) throw new Error("PAIDBY_PARTICIPANTS_REQUIRED");

    const group = await Group.findById(groupId);
    if (!group) throw new Error("INVALID_GROUP");

    const memberIds = group.members.map(m => m.toString());
    for (const p of participants) {
      if (!memberIds.includes(p.toString())) throw new Error("PARTICIPANTS_NOT_IN_GROUP");
    }
  } else {
    paidBy = userId;
    participants = [userId];
    groupId = null;
  }

  const category = await suggestCategory(description);

  const expense = await Expense.create({
    amount,
    paidBy,
    participants,
    description,
    category,
    type,
    groupId,
    attachmentUrl,
    date
  });

  return expense;
};

/* -----------------------------
   Get Group Expenses
----------------------------- */
export const getGroupExpensesService = async (groupId) => {
  const expenses = await Expense.find({ groupId })
    .populate("paidBy participants", "username email")
    .sort({ createdAt: -1 });

  return expenses;
};

/* -----------------------------
   Get Personal Expenses
----------------------------- */
export const getPersonalExpensesService = async ({ userId, page = 1, limit = 10, fromDate, toDate, category, description, sortBy = "date", order = "desc" }) => {
  const skip = (page - 1) * limit;
  const sortOrder = order === "asc" ? 1 : -1;

  const filter = { type: "personal", paidBy: userId };
  if (fromDate) filter.date = { $gte: new Date(fromDate) };
  if (toDate) filter.date = { ...(filter.date || {}), $lte: new Date(toDate) };
  if (category) filter.category = category;
  if (description) filter.description = { $regex: description, $options: "i" };

  const totalCount = await Expense.countDocuments(filter);
  const expenses = await Expense.find(filter)
    .populate("paidBy", "username email")
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  return { expenses, totalCount, totalPages: Math.ceil(totalCount / limit), page };
};

/* -----------------------------
   Delete Expense
----------------------------- */
export const deleteExpenseService = async (expenseId, userId) => {
  const expense = await Expense.findById(expenseId);
  if (!expense) throw new Error("EXPENSE_NOT_FOUND");

  if (expense.paidBy.toString() !== userId.toString()) throw new Error("UNAUTHORIZED");

  await Expense.findByIdAndDelete(expenseId);
  return true;
};
