const express = require("express");
const {
  createRequest,
  getRequests,
  reviewRequest,
  cancelRequest
} = require("../controllers/withdrawalController");
const protect = require("../middleware/auth");
const requireRole = require("../middleware/role");

const router = express.Router();

router.use(protect);

router.get("/", getRequests);
router.post("/", requireRole("child"), createRequest);
router.patch("/:id", requireRole("parent"), reviewRequest);
router.delete("/:id", requireRole("child"), cancelRequest);

module.exports = router;
