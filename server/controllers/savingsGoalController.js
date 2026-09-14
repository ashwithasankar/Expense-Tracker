const mongoose = require("mongoose");
const SavingsGoal = require("../models/SavingsGoal");
const AppError = require("../utils/AppError");

function serialize(goal) {
  const targetAmount = goal.targetAmount;
  const savedAmount = goal.savedAmount;
  const progress =
    targetAmount > 0
      ? Math.min((savedAmount / targetAmount) * 100, 100)
      : 0;
  const remaining = Math.max(targetAmount - savedAmount, 0);

  return {
    _id: goal._id,
    name: goal.name,
    targetAmount,
    savedAmount,
    progress: Math.round(progress * 10) / 10,
    remaining,
    completed: savedAmount >= targetAmount,
    createdAt: goal.createdAt,
    updatedAt: goal.updatedAt,
  };
}

async function createGoal(req, res, next) {
  try {
    const { name, targetAmount, savedAmount } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      throw new AppError("Goal name is required", 400);
    }

    if (
      targetAmount === undefined ||
      targetAmount === null ||
      Number.isNaN(Number(targetAmount)) ||
      Number(targetAmount) <= 0
    ) {
      throw new AppError("Target amount must be a positive number", 400);
    }

    let initialSaved = 0;
    if (savedAmount !== undefined && savedAmount !== null) {
      if (Number.isNaN(Number(savedAmount)) || Number(savedAmount) < 0) {
        throw new AppError("Saved amount cannot be negative", 400);
      }
      initialSaved = Number(savedAmount);
    }

    const goal = await SavingsGoal.create({
      name: name.trim(),
      targetAmount: Number(targetAmount),
      savedAmount: initialSaved,
      userId: req.userId,
    });

    res.status(201).json({
      success: true,
      message: "Savings goal created",
      data: serialize(goal),
    });
  } catch (err) {
    next(err);
  }
}

async function getGoals(req, res, next) {
  try {
    const goals = await SavingsGoal.find({ userId: req.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: goals.map(serialize),
    });
  } catch (err) {
    next(err);
  }
}

async function getGoal(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid savings goal ID", 400);
    }

    const goal = await SavingsGoal.findById(id);
    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }

    if (goal.userId !== req.userId) {
      throw new AppError("Not authorized to view this savings goal", 403);
    }

    res.status(200).json({
      success: true,
      data: serialize(goal),
    });
  } catch (err) {
    next(err);
  }
}

async function updateGoal(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid savings goal ID", 400);
    }

    const goal = await SavingsGoal.findById(id);
    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }

    if (goal.userId !== req.userId) {
      throw new AppError("Not authorized to modify this savings goal", 403);
    }

    const { name, targetAmount, savedAmount } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        throw new AppError("Goal name cannot be empty", 400);
      }
      goal.name = name.trim();
    }

    if (targetAmount !== undefined) {
      if (Number.isNaN(Number(targetAmount)) || Number(targetAmount) <= 0) {
        throw new AppError("Target amount must be a positive number", 400);
      }
      goal.targetAmount = Number(targetAmount);
    }

    if (savedAmount !== undefined) {
      if (Number.isNaN(Number(savedAmount)) || Number(savedAmount) < 0) {
        throw new AppError("Saved amount cannot be negative", 400);
      }
      goal.savedAmount = Number(savedAmount);
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: "Savings goal updated",
      data: serialize(goal),
    });
  } catch (err) {
    next(err);
  }
}

async function deleteGoal(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid savings goal ID", 400);
    }

    const goal = await SavingsGoal.findById(id);
    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }

    if (goal.userId !== req.userId) {
      throw new AppError("Not authorized to delete this savings goal", 403);
    }

    await goal.deleteOne();

    res.status(200).json({
      success: true,
      message: "Savings goal deleted",
    });
  } catch (err) {
    next(err);
  }
}

async function contribute(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid savings goal ID", 400);
    }

    const { amount } = req.body;

    if (
      amount === undefined ||
      amount === null ||
      Number.isNaN(Number(amount)) ||
      Number(amount) <= 0
    ) {
      throw new AppError("Contribution amount must be a positive number", 400);
    }

    const goal = await SavingsGoal.findById(id);
    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }

    if (goal.userId !== req.userId) {
      throw new AppError(
        "Not authorized to contribute to this savings goal",
        403
      );
    }

    goal.savedAmount = goal.savedAmount + Number(amount);
    await goal.save();

    res.status(200).json({
      success: true,
      message: "Contribution added",
      data: serialize(goal),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  contribute,
};
