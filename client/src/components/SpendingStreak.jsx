import "./SpendingStreak.css";

function SpendingStreak({ streak }) {
  const { streak: count, hasEnoughData, message } = streak;

  return (
    <div className="card streak-card">
      <h2 className="section-title" style={{ marginBottom: 14 }}>
        Spending Streak
      </h2>

      {count > 0 ? (
        <div className="streak-display">
          <span className="streak-flame" role="img" aria-label="fire">
            🔥
          </span>
          <div>
            <div className="streak-count">{count} Day{count === 1 ? "" : "s"}</div>
            <div className="streak-sub">within your daily allowance</div>
          </div>
        </div>
      ) : (
        <p className="streak-empty">
          {message || "Start tracking your spending to build your streak."}
        </p>
      )}
      {!hasEnoughData && (
        <p className="streak-hint">
          Streaks are calculated once you've set a monthly budget and logged
          some expenses.
        </p>
      )}
    </div>
  );
}

export default SpendingStreak;
