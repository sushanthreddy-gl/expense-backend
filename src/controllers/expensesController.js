// src/controllers/expenseController.js
import {
  createExpenseService,
  getGroupExpensesService,
  getPersonalExpensesService,
  deleteExpenseService
} from "../services/expensesService.js";

export const createExpense = async (req, res) => {
  try {
    const expense = await createExpenseService({ ...req.body, userId: req.user._id });
    res.status(201).json({ expense });
  } catch (err) {
    console.error(err);
    switch (err.message) {
      case "MISSING_FIELDS":
        return res.status(400).json({ message: "Amount and description are required" });
      case "GROUP_ID_REQUIRED":
        return res.status(400).json({ message: "groupId is required for group expenses" });
      case "PAIDBY_PARTICIPANTS_REQUIRED":
        return res.status(400).json({ message: "PaidBy and participants are required for group expenses" });
      case "INVALID_GROUP":
        return res.status(400).json({ message: "Invalid group" });
      case "PARTICIPANTS_NOT_IN_GROUP":
        return res.status(400).json({ message: "All participants must be members of the group" });
      default:
        return res.status(500).json({ message: "Server error" });
    }
  }
};

export const getGroupExpenses = async (req, res) => {
  try {
    const expenses = await getGroupExpensesService(req.params.groupId);
    res.json({ expenses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPersonalExpenses = async (req, res) => {
  try {
    const result = await getPersonalExpensesService({ 
      userId: req.user._id, 
      page: req.query.page, 
      limit: req.query.limit, 
      fromDate: req.query.fromDate, 
      toDate: req.query.toDate, 
      category: req.query.category, 
      description: req.query.description, 
      sortBy: req.query.sortBy, 
      order: req.query.order 
    });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    await deleteExpenseService(req.params.expenseId, req.user._id);
    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    console.error(err);
    if (err.message === "EXPENSE_NOT_FOUND") return res.status(404).json({ message: "Expense not found" });
    if (err.message === "UNAUTHORIZED") return res.status(403).json({ message: "Unauthorized" });
    res.status(500).json({ message: "Server error" });
  }
};
