require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");

const app = express();

// ✅ Correct middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas connected to netra_sena"))
  .catch((err) => console.error(err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api", require("./routes/suspects")); 
app.use("/api", require("./routes/logs"));


// Test route
app.get("/", (req, res) => {
  res.send("Auth backend running");
});

app.get("/docs", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>API Documentation</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background: #f4f6f8;
      padding: 30px;
    }
    h1 {
      color: #222;
    }
    h2 {
      margin-top: 30px;
      color: #444;
    }
    .card {
      background: #fff;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.08);
      margin-bottom: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th, td {
      text-align: left;
      padding: 10px;
      border-bottom: 1px solid #ddd;
    }
    th {
      background: #f0f0f0;
    }
    .method {
      font-weight: bold;
      padding: 4px 8px;
      border-radius: 4px;
      color: #fff;
      font-size: 12px;
    }
    .GET { background: #28a745; }
    .POST { background: #007bff; }
    .PUT { background: #ffc107; color: #000; }
    .DELETE { background: #dc3545; }
    code {
      background: #eee;
      padding: 3px 6px;
      border-radius: 4px;
    }
  </style>
</head>

<body>
  <h1>📘 Auth & Surveillance API</h1>
  <p><b>Base URL:</b> <code>https://auth-backend-6dqr.onrender.com</code></p>
  <p><b>Auth:</b> JWT via <code>Authorization: Bearer &lt;token&gt;</code></p>

  <div class="card">
    <h2>🔐 Authentication</h2>
    <table>
      <tr><th>Method</th><th>Endpoint</th><th>Description</th></tr>
      <tr>
        <td><span class="method POST">POST</span></td>
        <td><code>/api/auth/login</code></td>
        <td>Login and get JWT token</td>
      </tr>
    </table>
  </div>

  <div class="card">
    <h2>👤 Users (Admin only)</h2>
    <table>
      <tr><th>Method</th><th>Endpoint</th><th>Description</th></tr>
      <tr>
        <td><span class="method POST">POST</span></td>
        <td><code>/api/users</code></td>
        <td>Add new user</td>
      </tr>
      <tr>
        <td><span class="method PUT">PUT</span></td>
        <td><code>/api/users/:user_id</code></td>
        <td>Edit user</td>
      </tr>
      <tr>
        <td><span class="method DELETE">DELETE</span></td>
        <td><code>/api/users/:user_id</code></td>
        <td>Delete user</td>
      </tr>
    </table>
  </div>

  <div class="card">
    <h2>🕵️ Suspects</h2>
    <table>
      <tr><th>Method</th><th>Endpoint</th><th>Description</th></tr>
      <tr>
        <td><span class="method GET">GET</span></td>
        <td><code>/api/suspects</code></td>
        <td>List suspects</td>
      </tr>
      <tr>
        <td><span class="method POST">POST</span></td>
        <td><code>/api/suspects/add</code></td>
        <td>Add suspect (image upload)</td>
      </tr>
      <tr>
        <td><span class="method POST">POST</span></td>
        <td><code>/api/suspects/delete</code></td>
        <td>Delete suspect by name</td>
      </tr>
      <tr>
        <td><span class="method POST">POST</span></td>
        <td><code>/api/suspects/recognize</code></td>
        <td>Recognize suspect from image</td>
      </tr>
    </table>
  </div>

  <p style="margin-top:40px;color:#666;">
    © Auth Backend • Version 1.0.0
  </p>
</body>
</html>
`);
});


app.listen(process.env.PORT, () => {
  console.log(`Server Running on Port ${process.env.PORT}`);
});
