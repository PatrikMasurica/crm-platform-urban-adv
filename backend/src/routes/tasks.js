
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET ALL TASKS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.description,
        t.priority,
        t.status,
        t.due_date,
        t.created_at,
        t.campaign_id,
        t.assigned_to,
        c.name AS campaign_name,
        cl.company_name
      FROM tasks t
      LEFT JOIN campaigns c ON t.campaign_id = c.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      ORDER BY t.created_at DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Get tasks error:", error.message);
    res.status(500).json({
      message: "Nuk arritëm t'i marrim detyrat.",
    });
  }
});

// GET TASK BY ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        t.*,
        c.name AS campaign_name,
        cl.company_name
      FROM tasks t
      LEFT JOIN campaigns c ON t.campaign_id = c.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      WHERE t.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Detyra nuk u gjet.",
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Get task error:", error.message);
    res.status(500).json({
      message: "Gabim gjatë marrjes së detyrës.",
    });
  }
});

// CREATE TASK
router.post("/", async (req, res) => {
  try {
    const {
      campaign_id,
      assigned_to,
      title,
      description,
      priority,
      status,
      due_date,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Titulli i detyrës është i detyrueshëm.",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO tasks (
        campaign_id,
        assigned_to,
        title,
        description,
        priority,
        status,
        due_date
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [
        campaign_id || null,
        assigned_to || null,
        title.trim(),
        description || null,
        priority || "medium",
        status || "pending",
        due_date || null,
      ]
    );

    res.status(201).json({
      message: "Detyra u krijua me sukses.",
      task: result.rows[0],
    });
  } catch (error) {
    console.error("Create task error:", error.message);
    res.status(500).json({
      message: "Nuk arritëm ta krijojmë detyrën.",
    });
  }
});

// UPDATE TASK STATUS
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "in_progress",
      "completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Statusi nuk është valid.",
      });
    }

    const result = await pool.query(
      `
      UPDATE tasks
      SET status = $1
      WHERE id = $2
      RETURNING *
      `,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Detyra nuk u gjet.",
      });
    }

    res.status(200).json({
      message: "Statusi u përditësua.",
      task: result.rows[0],
    });
  } catch (error) {
    console.error("Update task error:", error.message);
    res.status(500).json({
      message: "Nuk arritëm ta përditësojmë statusin.",
    });
  }
});

module.exports = router;
