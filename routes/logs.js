const express = require("express");
const Log = require("../models/Log");
const auth = require("../middleware/auth");

const router = express.Router();

/**
 * GET /api/logs
 * Admin-only
 */
router.get("/logs", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const logs = await Log.find()
      .sort({ createdAt: -1 })
      .limit(100); // latest 100 logs

    res.json({
      count: logs.length,
      logs
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch logs" });
  }
});

module.exports = router;
