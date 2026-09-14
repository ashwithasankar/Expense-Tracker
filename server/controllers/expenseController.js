const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const AppError = require("../utils/AppError");

async function getExpenses(req, res, next) {
  try {
    // Identity comes from the verified JWT (req.userId), never from a
    // client-supplied query param.
    const expenses = await Expense.find({ userId: req.userId }).sort({
      date: -1,
    });

    res.status(200).json({
      success: true,
      data: expenses,
    });
  } catch (err) {
    next(err);
  }
}

async function addExpense(req, res, next) {
  try {
    const { title, amount, category, date } = req.body;

    if (!title || amount === undefined || amount === null) {
      throw new AppError("Title and amount are required", 400);
    }

    if (Number.isNaN(Number(amount)) || Number(amount) < 0) {
      throw new AppError("Amount must be a positive number", 400);
    }

    const expense = await Expense.create({
      title,
      amount: Number(amount),
      category,
      date,
      userId: req.userId,
    });

    res.status(201).json({
      success: true,
      message: "Expense added",
      data: expense,
    });
  } catch (err) {
    next(err);
  }
}

async function updateExpense(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid expense ID", 400);
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw new AppError("Expense not found", 404);
    }

    if (expense.userId !== req.userId) {
      throw new AppError("Not authorized to modify this expense", 403);
    }

    const { title, amount, category, date } = req.body;

    if (title !== undefined) expense.title = title;
    if (amount !== undefined) {
      if (Number.isNaN(Number(amount)) || Number(amount) < 0) {
        throw new AppError("Amount must be a positive number", 400);
      }
      expense.amount = Number(amount);
    }
    if (category !== undefined) expense.category = category;
    // date is intentionally included — the previous implementation on the
    // client dropped this field on edit, silently resetting it.
    if (date !== undefined) expense.date = date;

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated",
      data: expense,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid expense ID", 400);
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw new AppError("Expense not found", 404);
    }

    if (expense.userId !== req.userId) {
      throw new AppError("Not authorized to delete this expense", 403);
    }

    await expense.deleteOne();

    res.status(200).json({
      success: true,
      message: "Expense deleted",
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getExpenses, addExpense, updateExpense, deleteExpense };
