import { getDaysInMonth } from "./budgetCalculations";

/**
 * Counts consecutive past days (walking backward from yesterday) where
 * the user's logged spending stayed within that day's flat share of the
 * monthly budget (budget / days-in-that-month). Only real, logged expense
 * data is used — a day with no expenses logged is treated as ₹0 spent
 * that day, which is what the data actually shows, not a fabricated value.
 */
export function computeSpendingStreak({ expenses, budget, now = new Date() }) {
  if (!budget || Number(budget) <= 0) {
    return {
      streak: 0,
      hasEnoughData: false,
      message: "Set a monthly budget to start building your spending streak.",
    };
  }

  if (!expenses || expenses.length === 0) {
    return {
      streak: 0,
      hasEnoughData: false,
      message: "Start tracking your spending to build your streak.",
    };
  }

  const dailyTotals = {};
  let earliest = null;
  expenses.forEach((expense) => {
    const d = new Date(expense.date || expense.createdAt);
    if (Number.isNaN(d.getTime())) return;
    const key = d.toDateString();
    dailyTotals[key] = (dailyTotals[key] || 0) + Number(expense.amount || 0);
    if (!earliest || d < earliest) earliest = d;
  });

  if (!earliest) {
    return {
      streak: 0,
      hasEnoughData: false,
      message: "Start tracking your spending to build your streak.",
    };
  }

  let streak = 0;
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() - 1); // today isn't "complete" yet

  while (cursor >= earliest) {
    const daysInThatMonth = getDaysInMonth(cursor.getFullYear(), cursor.getMonth());
    const dailyAllowance = Number(budget) / daysInThatMonth;
    const spentThatDay = dailyTotals[cursor.toDateString()] || 0;

    if (spentThatDay <= dailyAllowance) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  if (streak === 0) {
    return {
      streak: 0,
      hasEnoughData: true,
      message: "Stay within your daily allowance to start a new streak.",
    };
  }

  return { streak, hasEnoughData: true, message: null };
}
