const express = require("express");
const { getMyChildren } = require("../controllers/userController");
const protect = require("../middleware/auth");
const requireRole = require("../middleware/role");

const router = express.Router();

router.get("/children", protect, requireRole("parent"), getMyChildren);

module.exports = router;
