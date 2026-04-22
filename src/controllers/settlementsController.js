// src/controllers/settlementController.js
import {
  createSettlementService,
  getSettlementsForGroupService,
  settleGroupService
} from "../services/settlementsService.js";

export const settleGroupExpenses = async (req, res) => {
  try {
    const result = await settleGroupService(req.params.groupId);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(err.message === "GROUP_NOT_FOUND" ? 404 : 500).json({ message: "Server error" });
  }
};

export const createSettlement = async (req, res) => {
  try {
    const settlement = await createSettlementService(req.body);
    res.status(201).json({ settlement });
  } catch (err) {
    console.error("createSettlement error:", err);
    res.status(err.message === "INVALID_INPUT" ? 400 : 500).json({ message: "Failed to create settlement" });
  }
};

export const getSettlementsForGroup = async (req, res) => {
  try {
    const settlements = await getSettlementsForGroupService(req.params.groupId);
    res.json({ settlements });
  } catch (err) {
    console.error("getSettlementsForGroup error:", err);
    res.status(500).json({ message: "Failed to fetch settlements" });
  }
};
