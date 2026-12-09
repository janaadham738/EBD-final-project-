const SavingsGoal = require("../models/SavingsGoal");
const Transaction = require("../models/Transaction");
const WithdrawalRequest = require("../models/WithdrawalRequest");
const { isPositiveNumber, isValidId } = require("../utils/helpers");

// POST /api/withdrawals  (child only)
// Body: { goalId, amount, reason }
const createRequest = async (req, res) => {
  try {
    const { goalId, amount, reason } = req.body;

    if (!req.user.parent) {
      return res.status(400).json({ message: "Your account is not linked to a parent" });
    }
    if (!isValidId(goalId)) {
      return res.status(400).json({ message: "Please choose a savings goal" });
    }
    if (!isPositiveNumber(amount)) {
      return res.status(400).json({ message: "Amount must be more than 0" });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: "Please give a reason" });
    }

    const goal = await SavingsGoal.findOne({ _id: goalId, child: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    if (amount > goal.currentAmount) {
      return res
        .status(400)
        .json({ message: "You cannot withdraw more than you have saved in this goal" });
    }

    const request = await WithdrawalRequest.create({
      child: req.user._id,
      parent: req.user.parent,
      goal: goal._id,
      amount,
      reason: reason.trim()
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: "Could not send request", error: err.message });
  }
};

// GET /api/withdrawals
// Child: their own requests. Parent: requests sent to them.
const getRequests = async (req, res) => {
  try {
    const filter =
      req.user.role === "child" ? { child: req.user._id } : { parent: req.user._id };

    const requests = await WithdrawalRequest.find(filter)
      .populate("child", "name")
      .populate("goal", "title currentAmount")
      .sort({ date: -1 });

    res.status(200).json(requests);
  } catch (err) {
    res.status(500).json({ message: "Could not load requests", error: err.message });
  }
};

// PATCH /api/withdrawals/:id  (parent only)
// Body: { status: "approved" | "rejected" }
const reviewRequest = async (req, res) => {
  try {
    const { status } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }

    const request = await WithdrawalRequest.findOne({
      _id: req.params.id,
      parent: req.user._id
    });
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ message: "This request was already answered" });
    }

    if (status === "approved") {
      const goal = await SavingsGoal.findById(request.goal);
      if (!goal) {
        return res.status(404).json({ message: "The savings goal no longer exists" });
      }
      if (request.amount > goal.currentAmount) {
        return res.status(400).json({
          message: "The goal does not have enough savings for this withdrawal anymore"
        });
      }

      await Transaction.create({
        child: request.child,
        parent: req.user._id,
        goal: goal._id,
        amount: request.amount,
        type: "withdrawal"
      });

      goal.currentAmount -= request.amount;
      goal.status = goal.currentAmount >= goal.targetAmount ? "completed" : "active";
      await goal.save();
    }

    request.status = status;
    await request.save();

    res.status(200).json(request);
  } catch (err) {
    res.status(500).json({ message: "Could not update request", error: err.message });
  }
};

// DELETE /api/withdrawals/:id  (child only, own pending request)
const cancelRequest = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }
    const request = await WithdrawalRequest.findOne({
      _id: req.params.id,
      child: req.user._id,
      status: "pending"
    });
    if (!request) {
      return res.status(404).json({ message: "Pending request not found" });
    }

    await request.deleteOne();
    res.status(200).json({ message: "Request cancelled" });
  } catch (err) {
    res.status(500).json({ message: "Could not cancel request", error: err.message });
  }
};

module.exports = { createRequest, getRequests, reviewRequest, cancelRequest };
