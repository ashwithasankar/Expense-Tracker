const User = require("../models/User");
const AppError = require("../utils/AppError");

async function getBudget(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).json({
      success: true,
      data: { budget: user.budget },
    });
  } catch (err) {
    next(err);
  }
}

async function updateBudget(req, res, next) {
  try {
    const { budget } = req.body;

    if (budget === undefined || Number.isNaN(Number(budget)) || Number(budget) < 0) {
      throw new AppError("Budget must be a positive number", 400);
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { budget: Number(budget) },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Budget updated",
      data: { budget: user.budget },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBudget, updateBudget };
