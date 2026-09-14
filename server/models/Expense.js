const mongoose = require("mongoose");

// Kept as a plain string (not required to be a Mongoose ObjectId ref) on
// purpose: existing data in the database currently stores the user's email
// in this field. Forcing it to ObjectId here would orphan every expense
// already saved. New expenses are written with the authenticated user's
// real _id (as a string) going forward. See scripts/migrateLegacyUserIds.js
// for an optional, non-destructive way to migrate old rows.
const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Others",
];

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      default: "Others",
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
