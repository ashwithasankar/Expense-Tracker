const mongoose = require("mongoose");

// Mirrors the ownership pattern used by Expense: userId is the authenticated
// user's _id (as a string, taken from the verified JWT — never trusted from
// the client), not a Mongoose ref. This is a brand-new model with no legacy
// data, so there's no migration concern here.
const savingsGoalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    savedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

savingsGoalSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("SavingsGoal", savingsGoalSchema);
