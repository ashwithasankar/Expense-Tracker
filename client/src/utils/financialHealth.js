import { totalForMonth } from "./budgetCalculations";

function monthKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function statusForScore(score) {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 50) return "Fair";
  if (score >= 30) return "Needs Attention";
  return "Critical";
}

/**
 * A transparent, rule-based "financial wellness" score out of 100 — not a
 * scientific/credit-style score. Five weighted factors, each computed from
 * the user's own real data (never invented), each capped so one factor
 * can't dominate:
 *
 *   - Budget usage this month           (30 pts)
 *   - Month-over-month spending trend   (25 pts)
 *   - Highest-category concentration    (20 pts)
 *   - Savings goal progress             (15 pts)
 *   - Day-to-day spending consistency   (10 pts)
 *
 * Any factor without enough data to evaluate falls back to a neutral
 * mid-range value rather than penalizing (or flattering) the user for
 * missing history.
 */
export function computeFinancialHealth({ expenses, budget, savingsGoals, now = new Date() }) {
  const list = expenses || [];
  const factors = [];

  // 1) Budget usage (30 pts)
  let budgetScore = 20; // neutral default when no budget is set
  if (budget && Number(budget) > 0) {
    const spent = totalForMonth(list, now);
    const usedPct = (spent / Number(budget)) * 100;
    if (usedPct <= 50) budgetScore = 30;
    else if (usedPct <= 75) budgetScore = 24;
    else if (usedPct <= 90) budgetScore = 16;
    else if (usedPct <= 100) budgetScore = 8;
    else budgetScore = 0;
  }
  factors.push({ label: "Budget usage", score: budgetScore, max: 30 });

  // 2) Month-over-month trend (25 pts)
  const currTotal = totalForMonth(list, now);
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevTotal = totalForMonth(list, prevDate);
  let trendScore = 15; // neutral default with no prior month to compare
  if (prevTotal > 0) {
    const changePct = ((currTotal - prevTotal) / prevTotal) * 100;
    if (changePct <= 0) trendScore = 25;
    else if (changePct <= 10) trendScore = 18;
    else if (changePct <= 25) trendScore = 10;
    else trendScore = 0;
  }
  factors.push({ label: "Spending trend", score: trendScore, max: 25 });

  // 3) Category concentration (20 pts) — based on the current month if it
  // has data, otherwise all-time, so a fresh month doesn't look empty.
  const catTotals = {};
  const currentKey = monthKey(now);
  let scopeTotal = 0;
  list.forEach((expense) => {
    const d = new Date(expense.date || expense.createdAt);
    if (Number.isNaN(d.getTime())) return;
    if (monthKey(d) !== currentKey) return;
    const category = expense.category || "Others";
    const amount = Number(expense.amount) || 0;
    catTotals[category] = (catTotals[category] || 0) + amount;
    scopeTotal += amount;
  });
  if (scopeTotal === 0) {
    list.forEach((expense) => {
      const category = expense.category || "Others";
      const amount = Number(expense.amount) || 0;
      catTotals[category] = (catTotals[category] || 0) + amount;
      scopeTotal += amount;
    });
  }
  let concentrationScore = 20;
  if (scopeTotal > 0) {
    const highestShare = Math.max(...Object.values(catTotals)) / scopeTotal;
    if (highestShare <= 0.3) concentrationScore = 20;
    else if (highestShare <= 0.45) concentrationScore = 14;
    else if (highestShare <= 0.6) concentrationScore = 8;
    else concentrationScore = 2;
  }
  factors.push({ label: "Category balance", score: concentrationScore, max: 20 });

  // 4) Savings goal progress (15 pts)
  let savingsScore = 8; // neutral default with no goals yet
  const goals = savingsGoals || [];
  if (goals.length > 0) {
    const avgProgress =
      goals.reduce((sum, g) => sum + Math.min(g.progress || 0, 100), 0) / goals.length;
    savingsScore = Math.round((avgProgress / 100) * 15);
  }
  factors.push({ label: "Savings progress", score: savingsScore, max: 15 });

  // 5) Day-to-day consistency (10 pts) — coefficient of variation of daily
  // totals within the current month; steadier spending scores higher than
  // a few huge, bursty days.
  const dailyTotals = {};
  list.forEach((expense) => {
    const d = new Date(expense.date || expense.createdAt);
    if (Number.isNaN(d.getTime())) return;
    if (monthKey(d) !== currentKey) return;
    dailyTotals[d.toDateString()] = (dailyTotals[d.toDateString()] || 0) + Number(expense.amount || 0);
  });
  const dayValues = Object.values(dailyTotals);
  let consistencyScore = 6; // neutral default with too little history
  if (dayValues.length >= 3) {
    const mean = dayValues.reduce((a, b) => a + b, 0) / dayValues.length;
    const variance =
      dayValues.reduce((sum, v) => sum + (v - mean) ** 2, 0) / dayValues.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = mean > 0 ? stdDev / mean : 0;
    if (coefficientOfVariation <= 0.5) consistencyScore = 10;
    else if (coefficientOfVariation <= 1) consistencyScore = 7;
    else if (coefficientOfVariation <= 1.5) consistencyScore = 4;
    else consistencyScore = 1;
  }
  factors.push({ label: "Spending consistency", score: consistencyScore, max: 10 });

  const score = Math.round(factors.reduce((sum, f) => sum + f.score, 0));
  const status = statusForScore(score);

  return {
    score,
    status,
    factors,
    hasData: list.length > 0,
  };
}
