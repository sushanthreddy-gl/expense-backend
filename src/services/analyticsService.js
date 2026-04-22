// services/analyticsService.js
import Expense from "../models/Expense.js";
import Group from "../models/Group.js";

/* ---------------------------------------------------
   1) User Group Analytics
--------------------------------------------------- */
export const computeUserGroupAnalytics = async (userId) => {
  const groups = await Group.find({ members: userId }).lean();
  const analytics = [];

  for (const group of groups) {
    const groupId = String(group._id);

    const expenses = await Expense.find({ groupId }).lean();

    let userTotal = 0;

    for (const expense of expenses) {
      if (!expense.participants || expense.participants.length === 0) continue;

      const participantIds = expense.participants.map(p => String(p));

      if (!participantIds.includes(userId)) continue;

      const share = expense.amount / participantIds.length;
      userTotal += share;
    }

    analytics.push({
      groupId,
      groupName: group.name,
      userTotal: Number(userTotal.toFixed(2))
    });
  }

  return analytics;
};

/* ---------------------------------------------------
   2) Group Category Analytics
--------------------------------------------------- */
export const computeGroupCategoryAnalytics = async (groupId) => {
  const expenses = await Expense.find({ groupId }).lean();

  const categoryTotals = {};
  expenses.forEach((exp) => {
    const category = exp.category || "Uncategorized";
    categoryTotals[category] = (categoryTotals[category] || 0) + Number(exp.amount || 0);
  });

  return Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value,
  }));
};

/* ---------------------------------------------------
   3) Personal Analytics (Monthly Split)
--------------------------------------------------- */
export const computePersonalAnalytics = async (userId) => {
  const expenses = await Expense.find({ participants: userId }).lean();
  const monthlyTotals = {};

  expenses.forEach((e) => {
    if (!e.participants.some(p => p.toString() === userId)) return;

    const share = Number(e.amount) / (e.participants.length || 1);

    const date = e.date || e.createdAt;
    const month = new Date(date).toISOString().slice(0, 7);

    monthlyTotals[month] = (monthlyTotals[month] || 0) + share;
  });

  return Object.keys(monthlyTotals)
    .sort()
    .map((month) => ({
      month,
      totalAmount: Math.round(monthlyTotals[month] * 100) / 100
    }));
};

/* ---------------------------------------------------
   4) Personal Category Analytics
--------------------------------------------------- */
export const computePersonalCategoryAnalytics = async (userId) => {
  const expenses = await Expense.find({ participants: userId }).lean();
  const categoryTotals = {};

  expenses.forEach((e) => {
    if (!e.participants.some(p => p.toString() === userId)) return;

    const share = Number(e.amount) / (e.participants.length || 1);
    const category = e.category || "Uncategorized";

    categoryTotals[category] = (categoryTotals[category] || 0) + share;
  });

  return Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100
  }));
};
