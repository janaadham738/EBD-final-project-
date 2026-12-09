const mongoose = require("mongoose");
const User = require("../models/User");

// A child sees their own data; a parent sees the data of all their children.
// Returns a Mongo filter such as { child: <id> } or { child: { $in: [ids] } }
const childFilter = async (user) => {
  if (user.role === "child") {
    return { child: user._id };
  }
  const children = await User.find({ parent: user._id }).select("_id");
  return { child: { $in: children.map((c) => c._id) } };
};

// true if the value is a positive, finite number
const isPositiveNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isValidId = (id) => mongoose.isValidObjectId(id);

module.exports = { childFilter, isPositiveNumber, isValidId };
