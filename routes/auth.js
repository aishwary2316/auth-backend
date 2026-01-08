const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const logAction = require("../utils/logger");

const router = express.Router();

/**
 * 🔐 LOGIN
 */
router.post("/login", async (req, res) => {
  try {
    const { user_id, password } = req.body;

    if (!user_id || !password) {
      await logAction({
        user: null,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 400,
        success: false,
        message: "Login failed: missing credentials"
      });

      return res
        .status(400)
        .json({ message: "user_id and password required" });
    }

    const user = await User.findOne({ user_id });

    if (!user) {
      await logAction({
        user: { user_id, role: "unknown" },
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 401,
        success: false,
        message: `Login failed: user not found (${user_id})`
      });

      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      await logAction({
        user: { user_id: user.user_id, role: user.role },
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 401,
        success: false,
        message: "Login failed: incorrect password"
      });

      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: user.role,
        status: user.status
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    await logAction({
      user: { user_id: user.user_id, role: user.role },
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 200,
      success: true,
      message: "Login successful"
    });

    res.json({
      message: "Login successful",
      token
    });

  } catch (err) {
    await logAction({
      user: null,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Login failed: server error"
    });

    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
