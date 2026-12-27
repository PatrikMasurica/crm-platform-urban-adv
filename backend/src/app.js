const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const app = express();
const notesRouter = require("./routes/notes");

const clientsRouter = require("./routes/clients");
const dashboardRouter = require("./routes/dashboard");
const tasksRouter = require("./routes/tasks");

const campaignsRouter = require("./routes/campaigns");

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api/dashboard", dashboardRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/campaigns", campaignsRouter);
app.use("/api/notes", notesRouter);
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