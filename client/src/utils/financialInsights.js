import { getBudgetAlertLevel, computeDailyAllowance } from "./budgetCalculations";

function monthKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function safeDate(expense) {
  const d = new Date(expense.date || expense.createdAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Buckets every expense by "<year>-<month>" and by category within that
 * month, so every insight below can be derived from one pass over the data.
 */
function buildMonthlyBreakdown(expenses) {
  const byMonthCategory = {};
  const byMonthTotal = {};

  expenses.forEach((expense) => {
    const d = safeDate(expense);
    if (!d) return;
    const key = monthKey(d);
    const category = expense.category || "Others";
    const amount = Number(expense.amount) || 0;

    byMonthCategory[key] = byMonthCategory[key] || {};
    byMonthCategory[key][category] = (byMonthCategory[key][category] || 0) + amount;
    byMonthTotal[key] = (byMonthTotal[key] || 0) + amount;
  });

  return { byMonthCategory, byMonthTotal };
}

/**
 * Generates deterministic, rule-based observations from the user's real
 * expense + budget data. No external AI call — every insight here is a
 * plain arithmetic comparison, and each one is gated behind a "is there
 * enough real history for this to be meaningful" check so we never show a
 * misleading statement (e.g. a month-over-month % change with no prior
 * month to compare against).
 */
export function generateInsights({ expenses, budget, now = new Date() }) {
  const insights = [];
  const list = expenses || [];
  if (list.length === 0) return insights;

  const { byMonthCategory, byMonthTotal } = buildMonthlyBreakdown(list);

  const currentKey = monthKey(now);
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevKey = monthKey(prevDate);

  const currentCats = byMonthCategory[currentKey] || {};
  const prevCats = byMonthCategory[prevKey] || {};
  const hasPriorMonth = Object.keys(prevCats).length > 0;

  // 1 & 2: per-category month-over-month change. Only shown when last
  // month actually had spending in that category, so the % is real.
  if (hasPriorMonth) {
    Object.keys(currentCats)
      .sort((a, b) => currentCats[b] - currentCats[a])
      .forEach((category) => {
        const curr = currentCats[category];
        const prev = prevCats[category];
        if (!prev) return;
        const changePct = ((curr - prev) / prev) * 100;
        if (changePct >= 10) {
          insights.push({
            type: "increase",
            text: `You spent ${Math.round(changePct)}% more on ${category} this month than last month.`,
          });
        } else if (changePct <= -10) {
          insights.push({
            type: "decrease",
            text: `Your ${category} spending is down ${Math.round(Math.abs(changePct))}% compared with last month.`,
          });
        }
      });
  }

  // 3: highest category — prefer the current month, fall back to
  // all-time so a brand-new month with a couple of entries still gets a
  // useful highest-category insight instead of nothing.
  const catsForHighest =
    Object.keys(currentCats).length > 0
      ? currentCats
      : Object.entries(list.reduce((acc, expense) => {
          const category = expense.category || "Others";
          acc[category] = (acc[category] || 0) + Number(expense.amount || 0);
          return acc;
        }, {})).reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {});

  const highestEntry = Object.entries(catsForHighest).sort((a, b) => b[1] - a[1])[0];
  if (highestEntry && highestEntry[1] > 0) {
    insights.push({
      type: "highest-category",
      text: `${highestEntry[0]} is currently your highest spending category.`,
    });
  }

  // 4 & 5: budget usage / exceeded.
  const alert = getBudgetAlertLevel({ budget, expenses: list, now });
  if (alert.level === "exceeded") {
    insights.push({ type: "budget-exceeded", text: alert.message });
  } else if (alert.level === "critical" || alert.level === "warning") {
    insights.push({
      type: "budget-warning",
      text: `You've used ${Math.round(alert.usedPct)}% of your monthly budget.`,
    });
  }

  // 6: daily allowance.
  const allowance = computeDailyAllowance({ budget, expenses: list, now });
  if (allowance.status === "ok") {
    insights.push({ type: "daily-allowance", text: allowance.message });
  }

  // 7: unusual spending — a category running well above its own recent
  // historical average. Needs at least 2 prior months of data for that
  // category so "normal" means something.
  const priorMonthKeys = Object.keys(byMonthCategory).filter(
    (key) => key !== currentKey
  );
  if (priorMonthKeys.length >= 2) {
    const categoryHistory = {};
    priorMonthKeys.forEach((key) => {
      Object.entries(byMonthCategory[key]).forEach(([category, amount]) => {
        categoryHistory[category] = categoryHistory[category] || [];
        categoryHistory[category].push(amount);
      });
    });

    Object.entries(currentCats).forEach(([category, curr]) => {
      const history = categoryHistory[category];
      if (!history || history.length < 2) return;
      const avg = history.reduce((a, b) => a + b, 0) / history.length;
      if (avg > 0 && curr >= avg * 1.5) {
        insights.push({
          type: "unusual",
          text: `Your ${category} spending is significantly higher than your normal spending.`,
        });
      }
    });
  }

  // 8: positive behavior — total spend down vs. last month.
  if (hasPriorMonth) {
    const currTotal = byMonthTotal[currentKey] || 0;
    const prevTotal = byMonthTotal[prevKey];
    if (prevTotal > 0 && currTotal < prevTotal) {
      insights.push({
        type: "positive",
        text: "Great job! Your spending is lower than last month.",
      });
    }
  }

  return insights;
}
