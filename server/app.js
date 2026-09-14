require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const savingsGoalRoutes = require("./routes/savingsGoalRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Fail fast if required environment variables are missing, instead of
// starting the server and failing confusingly on the first request.
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variable(s): ${missingEnvVars.join(
      ", "
    )}. Add them to server/.env before starting the server.`
  );
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "SpendWide API running" });
});

// Auth routes mounted at "/" so paths stay POST /signup, POST /login
// (unchanged from the original app.js), plus a new GET /me.
app.use("/", authRoutes);

// Expense routes mounted at "/" — the router itself defines the full
// paths (GET /expenses, POST /add-expense, etc.) to preserve the
// existing frontend contract.
app.use("/", expenseRoutes);

// Budget routes mounted at "/budget" -> GET /budget, PUT /budget
// (replaces the old, insecure GET/PUT /budget/:email).
app.use("/budget", budgetRoutes);

// Savings goals: POST/GET /savings-goals, GET/PUT/DELETE /savings-goals/:id,
// POST /savings-goals/:id/contribute. New feature, no legacy path to preserve.
app.use("/savings-goals", savingsGoalRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
