const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

// NOTE: The CAPTCHA (the distorted-text image) is generated and verified
// entirely on the frontend now — there's no Google reCAPTCHA token to check
// here anymore. This endpoint just handles email/password auth.
//
// Frontend-only CAPTCHA is a UX/basic-bot deterrent, not a hard security
// boundary — a scripted client could call this endpoint directly and skip
// it. If you want that closed off, add a matching server-side captcha
// check here (e.g. a short-lived signed code issued by the server and
// verified on submit) instead of relying on the browser alone.

// POST /api/auth/login   body: { email, password }
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: admin.role,
        templeIds: admin.templeIds,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      token,
      email: admin.email,
      role: admin.role,
      templeIds: admin.templeIds,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
}

module.exports = { login };