const express = require("express");
const {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");
const protect = require("../middleware/auth");

const router = express.Router();

// This router is mounted at "/" (app.js), i.e. a wildcard mount, so a
// router-wide `router.use(protect)` here would run for *every* request that
// falls through to it — including a typo'd/nonexistent URL — swallowing it
// as a 401 "not authorized" before app.js's real 404 handler ever gets a
// chance to run. Applying `protect` per-route instead keeps the exact same
// auth behavior on these four real endpoints while letting genuinely
// unknown routes correctly reach the 404 handler.
router.get("/expenses", protect, getExpenses);
router.post("/add-expense", protect, addExpense);
router.put("/update-expense/:id", protect, updateExpense);
router.delete("/delete-expense/:id", protect, deleteExpense);

module.exports = router;
