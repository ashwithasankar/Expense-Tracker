import { useState } from "react";
import { FaPlus, FaEdit, FaTrash, FaCheckCircle, FaPiggyBank } from "react-icons/fa";
import "./SavingsGoals.css";

function GoalForm({ initial, onSubmit, onCancel, submitLabel }) {
  const [name, setName] = useState(initial?.name || "");
  const [targetAmount, setTargetAmount] = useState(initial?.targetAmount ?? "");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !targetAmount || Number(targetAmount) <= 0) return;
    onSubmit({ name: name.trim(), targetAmount: Number(targetAmount) });
  };

  return (
    <form className="goal-form" onSubmit={submit}>
      <input
        type="text"
        placeholder="Goal name (e.g. New Laptop)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        placeholder="Target amount"
        min="1"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
      />
      <div className="goal-form-actions">
        <button type="submit" className="add-btn">
          {submitLabel}
        </button>
        <button type="button" className="goal-cancel-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ContributeForm({ onSubmit, onCancel }) {
  const [amount, setAmount] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    onSubmit(Number(amount));
    setAmount("");
  };

  return (
    <form className="contribute-form" onSubmit={submit}>
      <input
        type="number"
        placeholder="Amount to add"
        min="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        autoFocus
      />
      <button type="submit" className="add-btn">
        Add
      </button>
      <button type="button" className="goal-cancel-btn" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

function GoalCard({ goal, onEdit, onDelete, onContribute }) {
  const [mode, setMode] = useState(null); // null | "edit" | "contribute"

  if (mode === "edit") {
    return (
      <div className="goal-card">
        <GoalForm
          initial={goal}
          submitLabel="Save Changes"
          onCancel={() => setMode(null)}
          onSubmit={(updates) => {
            onEdit(goal._id, updates);
            setMode(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className={`goal-card ${goal.completed ? "goal-complete" : ""}`}>
      <div className="goal-card-top">
        <h3>{goal.name}</h3>
        <div className="goal-card-actions">
          <button aria-label="Edit goal" onClick={() => setMode("edit")}>
            <FaEdit />
          </button>
          <button aria-label="Delete goal" onClick={() => onDelete(goal._id)}>
            <FaTrash />
          </button>
        </div>
      </div>

      <div className="goal-amounts">
        <span>₹{goal.savedAmount.toLocaleString("en-IN")} saved</span>
        <span>of ₹{goal.targetAmount.toLocaleString("en-IN")}</span>
      </div>

      <div className="goal-progress-track">
        <div
          className="goal-progress-fill"
          style={{ width: `${Math.min(goal.progress, 100)}%` }}
        />
      </div>

      <div className="goal-footer">
        {goal.completed ? (
          <span className="goal-done">
            <FaCheckCircle /> Goal reached!
          </span>
        ) : (
          <span className="goal-remaining">
            ₹{goal.remaining.toLocaleString("en-IN")} remaining · {goal.progress}%
          </span>
        )}

        {!goal.completed &&
          (mode === "contribute" ? (
            <ContributeForm
              onCancel={() => setMode(null)}
              onSubmit={(amount) => {
                onContribute(goal._id, amount);
                setMode(null);
              }}
            />
          ) : (
            <button className="goal-contribute-btn" onClick={() => setMode("contribute")}>
              + Add Savings
            </button>
          ))}
      </div>
    </div>
  );
}

function SavingsGoals({ goals, loading, onCreate, onEdit, onDelete, onContribute }) {
  const [creating, setCreating] = useState(false);

  return (
    <div className="card savings-card">
      <div className="savings-header">
        <h2 className="section-title" style={{ margin: 0 }}>
          Savings Goals
        </h2>
        {!creating && (
          <button className="goal-new-btn" onClick={() => setCreating(true)}>
            <FaPlus /> New Goal
          </button>
        )}
      </div>

      {creating && (
        <div className="goal-card goal-new-card">
          <GoalForm
            submitLabel="Create Goal"
            onCancel={() => setCreating(false)}
            onSubmit={(values) => {
              onCreate(values);
              setCreating(false);
            }}
          />
        </div>
      )}

      {loading ? (
        <p className="savings-empty">Loading your savings goals…</p>
      ) : goals.length === 0 && !creating ? (
        <div className="savings-empty-state">
          <FaPiggyBank size={28} />
          <p>You don't have any savings goals yet. Create one to start tracking progress.</p>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onEdit={onEdit}
              onDelete={onDelete}
              onContribute={onContribute}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavingsGoals;
