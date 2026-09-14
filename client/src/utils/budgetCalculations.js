// Shared budget math used by the dashboard, Smart Insights, the Financial
// Health score, and the Spending Streak — kept in one place so each of
// those features stays consistent with each other instead of quietly
// re-deriving (and risking disagreeing about) the same numbers.

export function getDaysInMonth(year, month) {
  // Day 0 of "next month" is the last day of "this month".
  return new Date(year, month + 1, 0).getDate();
}

export function isSameMonth(date, reference) {
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth()
  );
}

export function totalForMonth(expenses, reference = new Date()) {
  return expenses.reduce((sum, expense) => {
    const d = new Date(expense.date || expense.createdAt);
    if (Number.isNaN(d.getTime()) || !isSameMonth(d, reference)) return sum;
    return sum + Number(expense.amount || 0);
  }, 0);
}

/**
 * "Safe to spend today": remaining budget spread over the remaining days
 * of the current month (today counts as a remaining day, so this can
 * never divide by zero even on the last day of the month).
 */
export function computeDailyAllowance({ budget, expenses, now = new Date() }) {
  if (!budget || Number(budget) <= 0) {
    return {
      status: "no-budget",
      amount: null,
      message: "Set a monthly budget to see how much you can safely spend today.",
    };
  }

  const spent = totalForMonth(expenses || [], now);
  const remaining = Number(budget) - spent;

  const daysInMonth = getDaysInMonth(now.getFullYear(), now.getMonth());
  const remainingDays = Math.max(daysInMonth - now.getDate() + 1, 1);

  if (remaining <= 0) {
    return {
      status: "exceeded",
      amount: 0,
      remaining: 0,
      remainingDays,
      message: "You've used your entire monthly budget. Try to hold off on new spending until next month.",
    };
  }

  const perDay = Math.floor(remaining / remainingDays);

  return {
    status: "ok",
    amount: perDay,
    remaining,
    remainingDays,
    message: `You can spend approximately ₹${perDay} per day and stay within your budget.`,
  };
}

/**
 * Visual/warning tier for the current month's budget usage. Thresholds
 * per spec: 50 / 75 / 90 / 100%.
 */
export function getBudgetAlertLevel({ budget, expenses, now = new Date() }) {
  if (!budget || Number(budget) <= 0) {
    return { level: "no-budget", usedPct: 0, message: null };
  }

  const spent = totalForMonth(expenses || [], now);
  const usedPct = (spent / Number(budget)) * 100;

  if (usedPct >= 100) {
    return {
      level: "exceeded",
      usedPct,
      message: "Your monthly budget has been exceeded.",
    };
  }
  if (usedPct >= 90) {
    return {
      level: "critical",
      usedPct,
      message: `${Math.round(usedPct)}% of your budget has been used.`,
    };
  }
  if (usedPct >= 75) {
    return {
      level: "warning",
      usedPct,
      message: "You're approaching your monthly budget.",
    };
  }
  if (usedPct >= 50) {
    return {
      level: "notice",
      usedPct,
      message: "You've used over half of your monthly budget.",
    };
  }
  return { level: "safe", usedPct, message: null };
}
