require('dotenv').config();
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth");
const requireAuth = require("./middleware/requireAuth");

// Load environment variables
dotenv.config({ path: __dirname + "/.env" });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/oauth", require("./routes/oauth"));
app.use("/api/apps", require("./routes/apps"));
app.use("/api/analytics", require("./routes/analytics"));

// Example Protected Route
app.get("/api/protected", requireAuth, (req, res) => {
  res.json({
    message: "You have accessed a protected route!",
    user: req.user,
  });
});

// Health Check
app.get("/", (req, res) => {
  res.send("Decentralized Access Manager API is running");
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
