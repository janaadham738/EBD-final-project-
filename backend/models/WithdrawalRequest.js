const mongoose = require("mongoose");

const withdrawalRequestSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SavingsGoal",
    required: true
  },
  amount: { type: Number, required: true },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("WithdrawalRequest", withdrawalRequestSchema);
