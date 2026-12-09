const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SavingsGoal",
    required: true
  },
  amount: { type: Number, required: true },
  type: {
    type: String,
    enum: ["deposit", "withdrawal", "allowance"],
    required: true
  },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Transaction", transactionSchema);
