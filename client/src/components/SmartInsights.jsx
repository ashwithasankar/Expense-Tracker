import {
  FaArrowUp,
  FaArrowDown,
  FaTrophy,
  FaExclamationTriangle,
  FaExclamationCircle,
  FaCoins,
  FaBolt,
  FaThumbsUp,
} from "react-icons/fa";
import "./SmartInsights.css";

const ICONS = {
  increase: <FaArrowUp />,
  decrease: <FaArrowDown />,
  "highest-category": <FaTrophy />,
  "budget-warning": <FaExclamationTriangle />,
  "budget-exceeded": <FaExclamationCircle />,
  "daily-allowance": <FaCoins />,
  unusual: <FaBolt />,
  positive: <FaThumbsUp />,
};

const TONE = {
  increase: "warn",
  decrease: "good",
  "highest-category": "neutral",
  "budget-warning": "warn",
  "budget-exceeded": "bad",
  "daily-allowance": "neutral",
  unusual: "warn",
  positive: "good",
};

function SmartInsights({ insights }) {
  return (
    <div className="card insights-card">
      <h2 className="section-title" style={{ marginBottom: 14 }}>
        Smart Spending Insights
      </h2>

      {insights.length === 0 ? (
        <p className="insights-empty">
          Keep logging expenses — once you have a bit more history, SpendWise
          will surface personalized insights here.
        </p>
      ) : (
        <ul className="insights-list">
          {insights.map((insight, i) => (
            <li key={i} className={`insight-item tone-${TONE[insight.type] || "neutral"}`}>
              <span className="insight-icon">{ICONS[insight.type] || <FaCoins />}</span>
              <span>{insight.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SmartInsights;
