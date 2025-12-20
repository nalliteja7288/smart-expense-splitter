import Expense from "../model/expense.model.js";

import Group from "../model/group.model.js";

export async function addExpense(req, res, next) {
  try {
    const { groupId, title, amount, paidBy, splitType, participants, type } = req.body;

    let splitBetween = req.body.splitBetween;

    if (!splitBetween || splitBetween.length === 0) {
      let involvedUserIds = participants;

      if (!involvedUserIds || involvedUserIds.length === 0) {
        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });
        involvedUserIds = group.members;
      }

      const share = amount / involvedUserIds.length;
      splitBetween = involvedUserIds.map(userId => ({
        user: userId,
        share: share
      }));
    }

    const expense = await Expense.create({
      groupId,
      title,
      amount,
      paidBy,
      type: type || 'expense',
      createdBy: req.user,
      splitBetween
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
}

export async function getGroupExpenses(req, res, next) {
  try {
    const expenses = await Expense.find({ groupId: req.params.groupId })
      .populate("paidBy", "name")
      .populate("createdBy", "name")
      .populate("splitBetween.user", "name");

    res.json(expenses);
  } catch (error) {
    next(error);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const { expenseId } = req.params;
    const expense = await Expense.findByIdAndDelete(expenseId);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    next(error);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const { expenseId } = req.params;
    const updates = req.body;

    const expense = await Expense.findByIdAndUpdate(expenseId, updates, { new: true });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (error) {
    next(error);
  }
}
