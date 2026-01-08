const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    user_id: String,
    name: String,
    contact_number: String,
    status: String,
    role: String,
    password: String
  },
  {
    versionKey: false   // ✅ THIS FIXES THE ISSUE
  }
);

module.exports = mongoose.model("User", UserSchema, "users");
