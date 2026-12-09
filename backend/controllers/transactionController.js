const SavingsGoal = require("../models/SavingsGoal");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const { childFilter, isPositiveNumber, isValidId } = require("../utils/helpers");

// POST /api/transactions/deposit  (child only)
// Body: { goalId, amount }
const addSavings = async (req, res) => {
  try {
    const { goalId, amount } = req.body;

    if (!isValidId(goalId)) {
      return res.status(400).json({ message: "Please choose a savings goal" });
    }
    if (!isPositiveNumber(amount)) {
      return res.status(400).json({ message: "Amount must be more than 0" });
    }

    const goal = await SavingsGoal.findOne({ _id: goalId, child: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const transaction = await Transaction.create({
      child: req.user._id,
      goal: goal._id,
      amount,
      type: "deposit"
    });

    goal.currentAmount += amount;
    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = "completed";
    }
    await goal.save();

    res.status(201).json({ transaction, goal });
  } catch (err) {
    res.status(500).json({ message: "Could not add savings", error: err.message });
  }
};

// POST /api/transactions/allowance  (parent only)
// Body: { childId, goalId, amount }
const addAllowance = async (req, res) => {
  try {
    const { childId, goalId, amount } = req.body;

    if (!isValidId(childId)) {
      return res.status(400).json({ message: "Please choose a child" });
    }
    if (!isValidId(goalId)) {
      return res.status(400).json({ message: "Please choose a savings goal" });
    }
    if (!isPositiveNumber(amount)) {
      return res.status(400).json({ message: "Amount must be more than 0" });
    }

    // The child must belong to this parent
    const child = await User.findOne({ _id: childId, parent: req.user._id });
    if (!child) {
      return res.status(404).json({ message: "Child not found" });
    }

    // The goal must belong to that child
    const goal = await SavingsGoal.findOne({ _id: goalId, child: child._id });
    if (!goal) {
      return res.status(404).json({ message: "Goal not found for this child" });
    }

    const transaction = await Transaction.create({
      child: child._id,
      parent: req.user._id,
      goal: goal._id,
      amount,
      type: "allowance"
    });

    goal.currentAmount += amount;
    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = "completed";
    }
    await goal.save();

    res.status(201).json({ transaction, goal });
  } catch (err) {
    res.status(500).json({ message: "Could not add allowance", error: err.message });
  }
};

// GET /api/transactions
// Child: their own history. Parent: history of all their children.
const getTransactions = async (req, res) => {
  try {
    const filter = await childFilter(req.user);
    const transactions = await Transaction.find(filter)
      .populate("child", "name")
      .populate("goal", "title")
      .sort({ date: -1 });
    res.status(200).json(transactions);
  } catch (err) {
    res.status(500).json({ message: "Could not load history", error: err.message });
  }
};

module.exports = { addSavings, addAllowance, getTransactions };
