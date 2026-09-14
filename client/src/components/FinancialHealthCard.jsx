import "./FinancialHealthCard.css";

const STATUS_COLOR = {
  Excellent: "#10B981",
  Good: "#3B82F6",
  Fair: "#F59E0B",
  "Needs Attention": "#FB923C",
  Critical: "#EF4444",
};

function FinancialHealthCard({ health }) {
  const { score, status, factors, hasData } = health;
  const color = STATUS_COLOR[status] || "#3B82F6";
  const ringStyle = {
    background: `conic-gradient(${color} ${score * 3.6}deg, var(--bg-card-alt) 0deg)`,
  };

  // Call out the single factor pulling the score down the most, so the
  // headline number always comes with a concrete, actionable reason —
  // per the "don't make it look scientifically authoritative" requirement,
  // this reads as a plain wellness note, not a credit-style verdict.
  const weakest = [...factors].sort(
    (a, b) => a.score / a.max - b.score / b.max
  )[0];

  return (
    <div className="card health-card">
      <h2 className="section-title" style={{ marginBottom: 18 }}>
        Financial Health
      </h2>

      <div className="health-body">
        <div className="health-ring" style={ringStyle}>
          <div className="health-ring-inner">
            <span className="health-score">{score}</span>
            <span className="health-max">/ 100</span>
          </div>
        </div>

        <div className="health-details">
          <span className="health-status" style={{ color }}>
            {status}
          </span>
          {!hasData ? (
            <p className="health-explanation">
              Add a few expenses to get your first SpendWise wellness score.
            </p>
          ) : (
            <p className="health-explanation">
              {weakest
                ? `${weakest.label} is your biggest opportunity right now.`
                : "Your finances look balanced across the board."}
            </p>
          )}

          <div className="health-factors">
            {factors.map((f) => (
              <div className="health-factor" key={f.label}>
                <div className="health-factor-labels">
                  <span>{f.label}</span>
                  <span>
                    {f.score}/{f.max}
                  </span>
                </div>
                <div className="health-factor-track">
                  <div
                    className="health-factor-fill"
                    style={{ width: `${(f.score / f.max) * 100}%`, background: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="health-disclaimer">
        A SpendWise wellness indicator based on your own data — not a credit
        score or financial advice.
      </p>
    </div>
  );
}

export default FinancialHealthCard;
