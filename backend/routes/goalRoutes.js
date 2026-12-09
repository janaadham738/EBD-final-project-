const express = require("express");
const {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
} = require("../controllers/goalController");
const protect = require("../middleware/auth");
const requireRole = require("../middleware/role");

const router = express.Router();

router.use(protect); // every goal route needs a logged-in user

router.get("/", getGoals);
router.post("/", requireRole("child"), createGoal);
router.put("/:id", requireRole("child"), updateGoal);
router.delete("/:id", requireRole("child"), deleteGoal);

module.exports = router;
