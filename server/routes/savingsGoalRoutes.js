const express = require("express");
const {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  contribute,
} = require("../controllers/savingsGoalController");
const protect = require("../middleware/auth");

const router = express.Router();

// All savings-goal routes require a valid token; identity/ownership is
// always derived from req.userId, never from a client-supplied field.
router.use(protect);

// Mounted at "/savings-goals" in app.js.
router.post("/", createGoal);
router.get("/", getGoals);
router.get("/:id", getGoal);
router.put("/:id", updateGoal);
router.delete("/:id", deleteGoal);
router.post("/:id/contribute", contribute);

module.exports = router;
