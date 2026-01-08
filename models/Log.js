const mongoose = require("mongoose");

const LogSchema = new mongoose.Schema(
  {
    user_id: String,
    role: String,
    method: String,
    endpoint: String,
    statusCode: Number,
    success: Boolean,
    message: String,
  },
  {
    timestamps: true, // createdAt, updatedAt
    versionKey: false
  }
);

module.exports = mongoose.model("Log", LogSchema, "logs");
