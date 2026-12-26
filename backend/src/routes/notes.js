
const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET all notes
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        n.id,
        n.content,
        n.created_at,
        n.campaign_id,
        n.user_id,
        c.name AS campaign_name,
        cl.company_name
      FROM notes n
      LEFT JOIN campaigns c ON n.campaign_id = c.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      ORDER BY n.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get notes error:", error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

// GET one note
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notes WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get note error:", error);
    res.status(500).json({ error: "Failed to fetch note" });
  }
});

// CREATE note
router.post("/", async (req, res) => {
  try {
    const { content, campaign_id, user_id } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Note content is required" });
    }

    const result = await pool.query(
      `INSERT INTO notes (content, campaign_id, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        content.trim(),
        campaign_id || null,
        user_id || null
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create note error:", error);
    res.status(500).json({ error: "Failed to create note" });
  }
});

// UPDATE note
router.put("/:id", async (req, res) => {
  try {
    const { content, campaign_id } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Note content is required" });
    }

    const result = await pool.query(
      `UPDATE notes
       SET content = $1, campaign_id = $2
       WHERE id = $3
       RETURNING *`,
      [content.trim(), campaign_id || null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update note error:", error);
    res.status(500).json({ error: "Failed to update note" });
  }
});

// DELETE note
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM notes WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Delete note error:", error);
    res.status(500).json({ error: "Failed to delete note" });
  }
});

module.exports = router;
