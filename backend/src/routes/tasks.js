const express = require("express");
const pool = require("../config/db");

const router = express.Router();

const allowedPriorities = ["low", "medium", "high"];
const allowedStatuses = ["pending", "in_progress", "completed"];

function isValidDate(value) {
  return !value || (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        tasks.*,
        campaigns.name AS campaign_name,
        clients.company_name
      FROM tasks
      LEFT JOIN campaigns ON campaigns.id = tasks.campaign_id
      LEFT JOIN clients ON clients.id = campaigns.client_id
      ORDER BY tasks.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get tasks error:", error.message);
    res.status(500).json({ message: "Failed to fetch tasks." });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  try {
    const result = await pool.query(
      `SELECT
        tasks.*,
        campaigns.name AS campaign_name,
        clients.company_name
       FROM tasks
       LEFT JOIN campaigns ON campaigns.id = tasks.campaign_id
       LEFT JOIN clients ON clients.id = campaigns.client_id
       WHERE tasks.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get task error:", error.message);
    res.status(500).json({ message: "Failed to fetch task." });
  }
});

router.post("/", async (req, res) => {
  const {
    campaign_id,
    assigned_to,
    title,
    description,
    priority = "medium",
    status = "pending",
    due_date,
  } = req.body;

  const campaignId =
    campaign_id === "" || campaign_id === null || campaign_id === undefined
      ? null
      : Number(campaign_id);

  const assignedTo =
    assigned_to === "" || assigned_to === null || assigned_to === undefined
      ? null
      : Number(assigned_to);

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Task title is required." });
  }

  if (campaignId !== null && (!Number.isInteger(campaignId) || campaignId <= 0)) {
    return res.status(400).json({ message: "Invalid campaign ID." });
  }

  if (assignedTo !== null && (!Number.isInteger(assignedTo) || assignedTo <= 0)) {
    return res.status(400).json({ message: "Invalid assigned user ID." });
  }

  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({ message: "Invalid task priority." });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid task status." });
  }

  if (!isValidDate(due_date)) {
    return res.status(400).json({ message: "Invalid due date." });
  }

  try {
    if (campaignId !== null) {
      const campaignResult = await pool.query(
        "SELECT id FROM campaigns WHERE id = $1",
        [campaignId]
      );

      if (campaignResult.rows.length === 0) {
        return res.status(404).json({ message: "Selected campaign does not exist." });
      }
    }

    if (assignedTo !== null) {
      const userResult = await pool.query(
        "SELECT id FROM users WHERE id = $1",
        [assignedTo]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: "Selected user does not exist." });
      }
    }

    const result = await pool.query(
      `INSERT INTO tasks
        (campaign_id, assigned_to, title, description, priority, status, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        campaignId,
        assignedTo,
        title.trim(),
        description?.trim() || null,
        priority,
        status,
        due_date || null,
      ]
    );

    res.status(201).json({
      message: "Task created successfully.",
      task: result.rows[0],
    });
  } catch (error) {
    console.error("Create task error:", error.message);
    res.status(500).json({ message: "Failed to create task." });
  }
});

router.patch("/:id/status", async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid task status." });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.json({
      message: "Task status updated successfully.",
      task: result.rows[0],
    });
  } catch (error) {
    console.error("Update task status error:", error.message);
    res.status(500).json({ message: "Failed to update task status." });
  }
});

module.exports = router;