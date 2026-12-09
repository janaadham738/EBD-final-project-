
const SavingsGoal = require("../models/SavingsGoal");
const Transaction = require("../models/Transaction");
const WithdrawalRequest = require("../models/WithdrawalRequest");
const { childFilter, isPositiveNumber, isValidId } = require("../utils/helpers");

// POST /api/goals (child only)
const createGoal = async (req, res) => {
  try {
    const { title, targetAmount, deadline } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Goal name is required" });
    }

    if (!isPositiveNumber(targetAmount)) {
      return res.status(400).json({ message: "Target amount must be more than 0" });
    }

    const goal = await SavingsGoal.create({
      child: req.user._id,
      title: title.trim(),
      targetAmount,
      deadline: deadline || undefined
    });

    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ message: "Could not create goal", error: err.message });
  }
};

// GET /api/goals
const getGoals = async (req, res) => {
  try {
    const filter = await childFilter(req.user);

    const goals = await SavingsGoal.find(filter)
      .populate("child", "name")
      .sort({ _id: -1 });

    res.status(200).json(goals);
  } catch (err) {
    res.status(500).json({ message: "Could not load goals", error: err.message });
  }
};

// PUT /api/goals/:id (child only, own goal)
const updateGoal = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid goal id" });
    }

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      child: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    
    const { title, targetAmount, deadline, currentAmount } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Goal name cannot be empty" });
      }

      goal.title = title.trim();
    }

    if (targetAmount !== undefined) {
      if (!isPositiveNumber(targetAmount)) {
        return res.status(400).json({ message: "Target amount must be more than 0" });
      }

      goal.targetAmount = Number(targetAmount);
    }

    if (deadline !== undefined) {
      goal.deadline = deadline || undefined;
    }

    // Update current savings amount
    if (currentAmount !== undefined) {
      const newAmount = Number(currentAmount);

      if (!Number.isFinite(newAmount) || newAmount < 0) {
        return res.status(400).json({
          message: "Current savings must be zero or more"
        });
      }

      goal.currentAmount = newAmount;
    }

    // Update goal status
    goal.status =
      goal.currentAmount >= goal.targetAmount ? "completed" : "active";

    await goal.save();

    res.status(200).json(goal);
  } catch (err) {
    res.status(500).json({ message: "Could not update goal", error: err.message });
  }
};

// DELETE /api/goals/:id (child only, own goal)
const deleteGoal = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid goal id" });
    }

    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      child: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    await Transaction.deleteMany({ goal: goal._id });
    await WithdrawalRequest.deleteMany({ goal: goal._id });

    res.status(200).json({ message: "Goal deleted" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete goal", error: err.message });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
};
