const User = require("../models/User");

// GET /api/users/children  (parent only)
// The children who registered with this parent's email
const getMyChildren = async (req, res) => {
  try {
    const children = await User.find({ parent: req.user._id }).select("-password");
    res.status(200).json(children);
  } catch (err) {
    res.status(500).json({ message: "Could not load children", error: err.message });
  }
};

module.exports = { getMyChildren };
