import { FaExclamationTriangle, FaExclamationCircle, FaInfoCircle } from "react-icons/fa";
import "./BudgetAlertBanner.css";

const ICON = {
  notice: <FaInfoCircle />,
  warning: <FaExclamationTriangle />,
  critical: <FaExclamationTriangle />,
  exceeded: <FaExclamationCircle />,
};

function BudgetAlertBanner({ alert }) {
  if (!alert || !alert.message) return null;

  return (
    <div className={`budget-alert level-${alert.level}`}>
      <span className="budget-alert-icon">{ICON[alert.level]}</span>
      <span>{alert.message}</span>
    </div>
  );
}

export default BudgetAlertBanner;
