import PieChart from "./components/PieChart";
import BarChart from "./components/BarChart";
import { FaWallet, FaCalendarDay, FaSignOutAlt, FaPiggyBank, FaCoins } from "react-icons/fa";
import SummaryCard from "./components/SummaryCard";
import ExpenseCard from "./components/ExpenseCard";
import FinancialHealthCard from "./components/FinancialHealthCard";
import SmartInsights from "./components/SmartInsights";
import SavingsGoals from "./components/SavingsGoals";
import SpendingStreak from "./components/SpendingStreak";
import BudgetAlertBanner from "./components/BudgetAlertBanner";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import API from "./api";
import "./Dashboard.css";

import { generateInsights } from "./utils/financialInsights";
import { computeFinancialHealth } from "./utils/financialHealth";
import { computeSpendingStreak } from "./utils/spendingStreak";
import {
  computeDailyAllowance,
  getBudgetAlertLevel,
  totalForMonth,
} from "./utils/budgetCalculations";

function Dashboard() {

  const [expenses, setExpenses] = useState([]);
  const totalExpense = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
      date: new Date().toISOString().split("T")[0]
  });
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [editId, setEditId] = useState(null);
  const [budget, setBudget] = useState(0);
  const [budgetInput, setBudgetInput] = useState("");
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  // Savings goals — fetched/managed here (like expenses/budget) so their
  // real data can also feed the Financial Health score, rather than living
  // only inside the SavingsGoals component.
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [goalsLoading, setGoalsLoading] = useState(true);

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {

    if (darkMode) {

      document.body.classList.add("dark");

      localStorage.setItem("theme", "dark");

    } else {

      document.body.classList.remove("dark");

      localStorage.setItem("theme", "light");

    }

  }, [darkMode]);
  const navigate = useNavigate();

  // Identity now comes from the JWT (attached automatically by the API
  // interceptor) rather than a client-supplied userId/email.
  const token = localStorage.getItem("token");

  // FETCH EXPENSES
  const fetchExpenses = async () => {
    try {
      const res = await API.get("/expenses");
      setExpenses(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load expenses");
    }
  };
  const fetchBudget = async () => {

    try {
      const res = await API.get("/budget");
      setBudget(res.data.data.budget);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load budget");
    }

};

  const fetchSavingsGoals = async () => {
    try {
      setGoalsLoading(true);
      const res = await API.get("/savings-goals");
      setSavingsGoals(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load savings goals");
    } finally {
      setGoalsLoading(false);
    }
  };

useEffect(() => {

  if (!token) {
    navigate("/");
    return;
  }

  fetchExpenses();
  fetchBudget();
  fetchSavingsGoals();

// eslint-disable-next-line react-hooks/exhaustive-deps
}, [token]);

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD OR UPDATE
  const handleSubmit = async () => {

    if (!form.title || !form.amount) {
      toast.error("Please enter a title and amount");
      return;
    }

    try {

      if (editId) {

        await API.put(`/update-expense/${editId}`, form);
        toast.success("Expense updated");

        setEditId(null);

      } else {

        await API.post("/add-expense", form);
        toast.success("Expense added");

      }

      setForm({
        title: "",
        amount: "",
        category: "Food",
          date:new Date().toISOString().split("T")[0]
      });

      fetchExpenses();

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save expense");
    }

  };

  // DELETE
  const deleteExpense = async (id) => {

    const confirmed = window.confirm(
      "Delete this expense? This cannot be undone."
    );
    if (!confirmed) return;

    try {
      await API.delete(`/delete-expense/${id}`);
      toast.success("Expense deleted");
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete expense");
    }

  };

  // EDIT
  const editExpense = (expense) => {

    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      // Previously omitted here, which silently reset the expense's date
      // to "today" on save. Now preserved like every other field.
      date: expense.date
        ? new Date(expense.date).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0]
    });

    setEditId(expense._id);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };
      const saveBudget = async () => {

  try {
    await API.put("/budget", {
      budget: Number(budgetInput)
    });

    setBudget(Number(budgetInput));

    setBudgetInput("");
    setIsEditingBudget(false);
  } catch (err) {
    toast.error(err.response?.data?.message || "Failed to save budget");
  }

};

  // SAVINGS GOALS handlers
  const createGoal = async ({ name, targetAmount }) => {
    try {
      await API.post("/savings-goals", { name, targetAmount });
      toast.success("Savings goal created");
      fetchSavingsGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create savings goal");
    }
  };

  const editGoal = async (id, updates) => {
    try {
      await API.put(`/savings-goals/${id}`, updates);
      toast.success("Savings goal updated");
      fetchSavingsGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update savings goal");
    }
  };

  const deleteGoal = async (id) => {
    const confirmed = window.confirm("Delete this savings goal? This cannot be undone.");
    if (!confirmed) return;

    try {
      await API.delete(`/savings-goals/${id}`);
      toast.success("Savings goal deleted");
      fetchSavingsGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete savings goal");
    }
  };

  const contributeToGoal = async (id, amount) => {
    try {
      const res = await API.post(`/savings-goals/${id}/contribute`, { amount });
      if (res.data?.data?.completed) {
        toast.success(`🎉 Goal reached: ${res.data.data.name}!`);
      } else {
        toast.success("Contribution added");
      }
      fetchSavingsGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add contribution");
    }
  };

  const filteredExpenses = expenses.filter((expense) => {

    const matchesSearch =
      expense.title.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "All" ||
      (expense.category || "Others") === filterCategory;

    return matchesSearch && matchesCategory;

  });
  const today = new Date().toDateString();

  const todayExpense = expenses
    .filter(
      (expense) =>
        expense.date &&
        new Date(expense.date).toDateString() === today
    )
    .reduce((sum, expense) => sum + Number(expense.amount), 0);

  const totalCategories = new Set(
    expenses.map((expense) => expense.category)
  ).size;

  const monthSpent = useMemo(() => totalForMonth(expenses), [expenses]);
  const remainingBudget = budget - monthSpent;

  const percentage =
    budget > 0
      ? Math.min((monthSpent / budget) * 100, 100)
      : 0;

  const budgetAlert = useMemo(
    () => getBudgetAlertLevel({ budget, expenses }),
    [budget, expenses]
  );

  const dailyAllowance = useMemo(
    () => computeDailyAllowance({ budget, expenses }),
    [budget, expenses]
  );

  const insights = useMemo(
    () => generateInsights({ expenses, budget }),
    [expenses, budget]
  );

  const health = useMemo(
    () => computeFinancialHealth({ expenses, budget, savingsGoals }),
    [expenses, budget, savingsGoals]
  );

  const streak = useMemo(
    () => computeSpendingStreak({ expenses, budget }),
    [expenses, budget]
  );

  const progressColor =
    percentage < 70 ? "#10B981" : percentage < 90 ? "#F59E0B" : "#EF4444";

  return (
    <div className="dashboard">

     <div className="top-bar">

  <div className="brand">
    <div className="brand-mark" role="img" aria-label="SpendWise">💰</div>
    <div className="brand-text">
      <h1>SpendWise</h1>
      <p>{currentUser?.name ? `Welcome back, ${currentUser.name}` : "Your personal finance dashboard"}</p>
    </div>
  </div>

  <div className="top-buttons">

    <button
      className="theme-btn"
      onClick={() => setDarkMode(!darkMode)}
    >
      {darkMode ? "☀️ Light" : "🌙 Dark"}
    </button>

    <button
      className="logout-btn"
      onClick={logout}
    >
      <FaSignOutAlt /> Logout
    </button>

  </div>

</div>

<div className="budget-card">

  {budget === 0 ? (

    <div className="budget-input">

      <h2>Set Monthly Budget</h2>

      <div className="budget-form">

        <input
          type="number"
          placeholder="Enter Monthly Budget"
          value={budgetInput}
          onChange={(e) => setBudgetInput(e.target.value)}
        />

        <button onClick={saveBudget}>
          Save Budget
        </button>

      </div>

    </div>

  ) : (

    <>
      <div className="budget-header">

        <h2>Monthly Budget</h2>

       {isEditingBudget ? (

  <div className="budget-edit">

    <input
      type="number"
      value={budgetInput}
      onChange={(e) => setBudgetInput(e.target.value)}
    />

    <button onClick={saveBudget}>
      Save
    </button>

  </div>

) : (

  <div className="budget-view">

    <h2>₹{budget}</h2>

    <button
      className="edit-budget-btn"
      onClick={() => {

        setBudgetInput(budget);
        setIsEditingBudget(true);

      }}
    >
      ✏️ Edit
    </button>

  </div>

)}
      </div>

      <div className="progress">

        <div
          className="progress-fill"
          style={{
            width: `${percentage}%`,
            background: progressColor,
          }}
        ></div>

      </div>

      <h3>
        Remaining : ₹{remainingBudget}
      </h3>

      <BudgetAlertBanner alert={budgetAlert} />

    </>

  )}

</div>

      <div className="summary-grid">

        <SummaryCard
          icon={<FaWallet />}
          title="Total Spent"
          value={`₹${monthSpent}`}
          color="#10B981"
        />

        <SummaryCard
          icon={"🎯"}
          title="Monthly Budget"
          value={budget > 0 ? `₹${budget}` : "Not set"}
          color="#3B82F6"
        />

        <SummaryCard
          icon={"🧮"}
          title="Remaining Budget"
          value={budget > 0 ? `₹${remainingBudget}` : "—"}
          color={remainingBudget < 0 ? "#EF4444" : "#8B5CF6"}
        />

        <SummaryCard
          icon={<FaCoins />}
          title="Safe to Spend Today"
          value={dailyAllowance.status === "ok" ? `₹${dailyAllowance.amount}` : "—"}
          color="#F59E0B"
        />

      </div>

      <div className="summary-grid secondary">

        <SummaryCard
          icon={<FaCalendarDay />}
          title="Today's Expense"
          value={`₹${todayExpense}`}
          color="#3B82F6"
        />

        <SummaryCard
          icon={"📂"}
          title="Categories"
          value={totalCategories}
          color="#8B5CF6"
        />

        <SummaryCard
          icon={"🧾"}
          title="Transactions"
          value={expenses.length}
          color="#F59E0B"
        />

        <SummaryCard
          icon={"📊"}
          title="Lifetime Total"
          value={`₹${totalExpense}`}
          color="#06B6D4"
        />

      </div>

      <div className="section">
        <div className="chart-grid">
          <FinancialHealthCard health={health} />
          <SmartInsights insights={insights} />
        </div>
      </div>

      <div className="chart-grid">

          <PieChart expenses={expenses} dark={darkMode} />

          <BarChart expenses={expenses} dark={darkMode} />

      </div>

      <div className="section">
        <SavingsGoals
          goals={savingsGoals}
          loading={goalsLoading}
          onCreate={createGoal}
          onEdit={editGoal}
          onDelete={deleteGoal}
          onContribute={contributeToGoal}
        />
      </div>

      <div className="section">
        <SpendingStreak streak={streak} />
      </div>

      <div className="form-group">

        <input
          type="text"
          name="title"
          placeholder="Expense Title"
          value={form.title}
          onChange={handleChange}
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Bills</option>
          <option>Entertainment</option>
          <option>Others</option>
        </select>

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={form.amount}
          onChange={handleChange}
        />
        <input
  type="date"
  name="date"
  value={form.date}
  onChange={handleChange}
/>

        <button className="add-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Add"}
        </button>
        </div>

        <div className="search-filter">

          <input
            type="text"
            placeholder="🔍 Search expense..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option>All</option>
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Bills</option>
            <option>Entertainment</option>
            <option>Others</option>
          </select>

        </div>
      <div className="expense-list">

  {filteredExpenses.length === 0 ? (
    <div className="empty-state">
      <FaPiggyBank size={22} style={{ marginBottom: 10, opacity: 0.6 }} />
      <p>
        {expenses.length === 0
          ? "No expenses yet — add your first one above."
          : "No expenses match your search/filter."}
      </p>
    </div>
  ) : (
    filteredExpenses.map((expense) => (

    <ExpenseCard
      key={expense._id}
      expense={expense}
      onEdit={editExpense}
      onDelete={deleteExpense}
    />

  ))
  )}

</div>

</div>
  );
}

export default Dashboard;
