const express = require("express");
const {
  addSavings,
  addAllowance,
  getTransactions
} = require("../controllers/transactionController");
const protect = require("../middleware/auth");
const requireRole = require("../middleware/role");

const router = express.Router();

router.use(protect);

router.get("/", getTransactions);
router.post("/deposit", requireRole("child"), addSavings);
router.post("/allowance", requireRole("parent"), addAllowance);

module.exports = router;
