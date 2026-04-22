import express from "express";
import auth from "../middleware/auth.js";
import { createExpense, deleteExpense, getGroupExpenses, getPersonalExpenses } from "../controllers/expensesController.js";

const router = express.Router();

router.post("/", auth, createExpense);
router.get("/group/:groupId", auth, getGroupExpenses);
router.get("/personal", auth, getPersonalExpenses);
router.delete("/:expenseId", auth, deleteExpense);

export default router;
