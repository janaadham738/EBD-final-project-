const mongoose = require("mongoose");

const savingsGoalSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: { type: String, required: true },
  targetAmount: { type: Number, required: true },
  currentAmount: { type: Number, default: 0 },
  deadline: { type: Date },
  status: {
    type: String,
    enum: ["active", "completed"],
    default: "active"
  }
});

module.exports = mongoose.model("SavingsGoal", savingsGoalSchema);
