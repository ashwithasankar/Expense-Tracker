const express = require("express");
const { getBudget, updateBudget } = require("../controllers/budgetController");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// Old routes were GET/PUT /budget/:email (trusted a client-supplied email
// as the identity — an IDOR vulnerability). Identity now comes from the
// token, so there is no :email param anymore. Mounted at "/budget" in
// app.js, so the final paths are GET /budget and PUT /budget.
router.get("/", getBudget);
router.put("/", updateBudget);

module.exports = router;
