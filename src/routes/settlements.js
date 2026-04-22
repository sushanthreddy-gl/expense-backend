import express from "express";
import auth from "../middleware/auth.js";
import { createSettlement, getSettlementsForGroup, settleGroupExpenses } from "../controllers/settlementsController.js";

const router = express.Router();

router.get("/settleGroup/:groupId", auth, settleGroupExpenses);

router.post("/", auth, createSettlement);
router.get("/group/:groupId", auth, getSettlementsForGroup);

export default router;