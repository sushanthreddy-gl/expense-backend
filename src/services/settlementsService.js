// src/services/settlementService.js
import Settlement from "../models/Settlement.js";
import Group from "../models/Group.js";
import Expense from "../models/Expense.js";
import settlementEngine from "../utils/settlementEngine.js";

/* -----------------------------
   Get Group Balances
----------------------------- */
export const settleGroupService = async (groupId) => {
  
  const group = await Group.findById(groupId).populate("members", "username email");
  
  if (!group) throw new Error("GROUP_NOT_FOUND");

  const expenses = await Expense.find({ groupId }).lean();
  const settlements = await Settlement.find({ groupId }).lean();

  const memberIds = group.members.map(m => m._id.toString());

  const result = settlementEngine(memberIds, expenses, settlements);

  // Build user lookup map
  const userMap = {};
  group.members.forEach(m => {
    userMap[m._id.toString()] = { username: m.username, email: m.email };
  });

  const minimalSettlements = result.map(s => ({
    fromId: s.from,
    fromName: userMap[s.from]?.username || "Unknown",
    toId: s.to,
    toName: userMap[s.to]?.username || "Unknown",
    amount: s.amount
  }));

  return minimalSettlements;
};

/* -----------------------------
   Create Settlement
----------------------------- */
export const createSettlementService = async ({ fromUser, toUser, amount, groupId }) => {
  if (!fromUser || !toUser || !amount) throw new Error("INVALID_INPUT");

  const settlement = await Settlement.create({ fromUser, toUser, amount, groupId });

  if (groupId) {
    await Group.findByIdAndUpdate(groupId, { $push: { settlements: settlement._id } });
  }

  return settlement;
};

/* -----------------------------
   Get Settlements for a Group
----------------------------- */
export const getSettlementsForGroupService = async (groupId) => {
  const settlements = await Settlement.find({ groupId }).populate("fromUser toUser", "username email");
  return settlements;
};
