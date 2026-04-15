require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const messageRoutes = require("./routes/messageRoutes");

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json()); // Body parser for JSON
app.use(express.urlencoded({ extended: false })); // Body parser for URL encoded data

// Serve static files from public directory
app.use(express.static("public"));

// Root Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Message Deduplication Service",
    version: "1.0.0",
    frontend: "http://localhost:3000/index.html",
    api: {
      base: "/api/messages",
      endpoints: {
        submit: "POST /api/messages",
        retrieve: "GET /api/messages",
        check: "GET /api/messages/:hash",
        clear: "DELETE /api/messages",
      },
    },
  });
});

// Routes
app.use("/api/messages", messageRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("❌ Global Error Handler:", err.stack);
  res.status(500).json({
    success: false,
    status: "error",
    message: "An unexpected error occurred on the server.",
    error: err.message,
  });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
  console.log(`🔗 Local link: http://localhost:${PORT}`);
});
