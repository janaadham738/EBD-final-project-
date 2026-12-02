const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// What we send back about a user (never the password)
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  parent: user.parent
});

// POST /api/auth/register
// Body: { name, email, password, role?, parentEmail? }
// role defaults to "parent". A child must give the email of their parent.
const register = async (req, res) => {
  try {
    const { name, email, password, parentEmail } = req.body;
    const role = req.body.role || "parent";

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }
    if (!["parent", "child"].includes(role)) {
      return res.status(400).json({ message: "Role must be parent or child" });
    }

    const cleanEmail = String(email).toLowerCase().trim();

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // A child is linked to their parent through the parent's email
    let parentId = null;
    if (role === "child") {
      if (!parentEmail) {
        return res
          .status(400)
          .json({ message: "A child needs the parent's email" });
      }
      const parent = await User.findOne({
        email: String(parentEmail).toLowerCase().trim(),
        role: "parent"
      });
      if (!parent) {
        return res.status(400).json({
          message: "No parent account found with that email. Ask your parent to register first."
        });
      }
      parentId = parent._id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: cleanEmail,
      password: hashedPassword,
      role,
      parent: parentId
    });

    res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Could not register", error: err.message });
  }
};

// POST /api/auth/login
// Body: { email, password }
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    const passwordMatches = user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Wrong email or password" });
    }

    res.status(200).json({ token: createToken(user._id), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Could not log in", error: err.message });
  }
};

// GET /api/auth/me  (needs a token) - used to restore the session on page reload
const getMe = (req, res) => {
  res.status(200).json({ user: publicUser(req.user) });
};

module.exports = { register, login, getMe };
