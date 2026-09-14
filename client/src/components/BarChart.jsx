import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function BarChart({ expenses, dark = true }) {

  const totals = {};

  expenses.forEach((expense) => {

    const category = expense.category || "Others";

    totals[category] =
      (totals[category] || 0) + Number(expense.amount);

  });

  const data = {

    labels: Object.keys(totals),

    datasets: [
  {
    label: "Expense",
    data: Object.values(totals),
    backgroundColor: [
      "#3B82F6",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#06B6D4"
    ],
    borderRadius: 8,
    borderWidth: 0
  }
]

  };

  // Axis/legend colors must adapt to the active theme — previously these
  // were hardcoded to light-on-dark colors (#fff/#CBD5E1), which made the
  // chart unreadable once the dashboard had an actual light theme to
  // switch to.
  const tickColor = dark ? "#CBD5E1" : "#334155";
  const gridColor = dark ? "#334155" : "#E2E8F0";
  const legendColor = dark ? "#fff" : "#0f172a";

  return (

    <div className="chart-card">

      <h2>Expenses By Category</h2>

      <Bar
  data={data}
  options={{
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: legendColor
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: tickColor
        },
        grid: {
          color: gridColor
        }
      },
      y: {
        ticks: {
          color: tickColor
        },
        grid: {
          color: gridColor
        }
      }
    }
  }}
/>

    </div>

  );

}

export default BarChart;