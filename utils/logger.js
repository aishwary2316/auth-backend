const Log = require("../models/Log");

async function logAction({
  user,
  method,
  endpoint,
  statusCode,
  success,
  message
}) {
  try {
    await Log.create({
      user_id: user?.user_id || "system",
      role: user?.role || "system",
      method,
      endpoint,
      statusCode,
      success,
      message
    });
  } catch (err) {
    console.error("Failed to write log:", err.message);
  }
}

module.exports = logAction;
