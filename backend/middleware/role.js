// Lets only the given roles through, e.g. requireRole("parent")
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res
      .status(403)
      .json({ message: `Only a ${roles.join(" or ")} can do this` });
  }
  next();
};

module.exports = requireRole;
