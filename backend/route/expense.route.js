import express from "express";
import protect from "../middleware/auth.middleware.js";
import { addExpense, getGroupExpenses, deleteExpense, updateExpense } from "../controller/expense.controller.js";
import { getGroupBalance } from "../controller/balance.controller.js";

const router = express.Router();

router.post("/", protect, addExpense);
router.get("/:groupId", protect, getGroupExpenses);
router.get("/:groupId/balance", protect, getGroupBalance);
router.delete("/:expenseId", protect, deleteExpense);
router.put("/:expenseId", protect, updateExpense);

export default router;
