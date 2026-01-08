const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const auth = require("../middleware/auth");
const logAction = require("../utils/logger");

const router = express.Router();

/**
 * ➕ ADD USER (Admin only)
 */
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 403,
        success: false,
        message: "Non-admin attempted to add user"
      });

      return res.status(403).json({ message: "Admin access required" });
    }

    const { user_id, name, contact_number, status, role, password } = req.body;

    const exists = await User.findOne({ user_id });
    if (exists) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 400,
        success: false,
        message: `User already exists: ${user_id}`
      });

      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      user_id,
      name,
      contact_number,
      status,
      role,
      password: hashedPassword
    });

    await user.save();

    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 201,
      success: true,
      message: `User created: ${user_id}`
    });

    res.status(201).json({ message: "User created successfully" });

  } catch (err) {
    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Failed to create user"
    });

    res.status(500).json({ message: err.message });
  }
});

/**
 * ✏️ EDIT USER (Admin only)
 */
router.put("/:user_id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 403,
        success: false,
        message: "Non-admin attempted to edit user"
      });

      return res.status(403).json({ message: "Admin access required" });
    }

    const updateData = { ...req.body };

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    const updatedUser = await User.findOneAndUpdate(
      { user_id: req.params.user_id },
      updateData,
      { new: true }
    );

    if (!updatedUser) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 404,
        success: false,
        message: `User not found: ${req.params.user_id}`
      });

      return res.status(404).json({ message: "User not found" });
    }

    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 200,
      success: true,
      message: `User updated: ${req.params.user_id}`
    });

    res.json({ message: "User updated successfully" });

  } catch (err) {
    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Failed to update user"
    });

    res.status(500).json({ message: err.message });
  }
});

/**
 * ❌ DELETE USER (Admin only)
 */
router.delete("/:user_id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 403,
        success: false,
        message: "Non-admin attempted to delete user"
      });

      return res.status(403).json({ message: "Admin access required" });
    }

    const deletedUser = await User.findOneAndDelete({
      user_id: req.params.user_id
    });

    if (!deletedUser) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 404,
        success: false,
        message: `User not found for delete: ${req.params.user_id}`
      });

      return res.status(404).json({ message: "User not found" });
    }

    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 200,
      success: true,
      message: `User deleted: ${req.params.user_id}`
    });

    res.json({ message: "User deleted successfully" });

  } catch (err) {
    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Failed to delete user"
    });

    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
