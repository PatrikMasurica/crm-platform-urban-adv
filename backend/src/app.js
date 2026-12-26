const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");

    res.status(200).json({
      status: "ok",
      database: "connected",
      time: result.rows[0].time,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(503).json({
      status: "error",
      database: "disconnected",
    });
  }
});

module.exports = app;