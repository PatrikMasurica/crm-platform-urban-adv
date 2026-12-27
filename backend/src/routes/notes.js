const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        n.id,
        n.content,
        n.created_at,
        n.client_id,
        n.campaign_id,
        n.user_id,
        campaigns.name AS campaign_name,
        clients.company_name
      FROM notes n
      LEFT JOIN campaigns ON campaigns.id = n.campaign_id
      LEFT JOIN clients
        ON clients.id = COALESCE(n.client_id, campaigns.client_id)
      ORDER BY n.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get notes error:", error.message);
    res.status(500).json({ message: "Failed to fetch notes." });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid note ID." });
  }

  try {
    const result = await pool.query(
      `SELECT
        n.*,
        campaigns.name AS campaign_name,
        clients.company_name
       FROM notes n
       LEFT JOIN campaigns ON campaigns.id = n.campaign_id
       LEFT JOIN clients
         ON clients.id = COALESCE(n.client_id, campaigns.client_id)
       WHERE n.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get note error:", error.message);
    res.status(500).json({ message: "Failed to fetch note." });
  }
});

router.post("/", async (req, res) => {
  const {
    content,
    client_id,
    campaign_id,
    user_id,
  } = req.body;

  const clientId =
    client_id === "" || client_id === null || client_id === undefined
      ? null
      : Number(client_id);

  const campaignId =
    campaign_id === "" || campaign_id === null || campaign_id === undefined
      ? null
      : Number(campaign_id);

  const userId =
    user_id === "" || user_id === null || user_id === undefined
      ? null
      : Number(user_id);

  if (!content || !content.trim()) {
    return res.status(400).json({ message: "Note content is required." });
  }

  for (const [name, value] of [
    ["Client", clientId],
    ["Campaign", campaignId],
    ["User", userId],
  ]) {
    if (value !== null && (!Number.isInteger(value) || value <= 0)) {
      return res.status(400).json({ message: `Invalid ${name.toLowerCase()} ID.` });
    }
  }

  try {
    if (clientId !== null) {
      const result = await pool.query(
        "SELECT id FROM clients WHERE id = $1",
        [clientId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Selected client does not exist." });
      }
    }

    if (campaignId !== null) {
      const result = await pool.query(
        "SELECT id, client_id FROM campaigns WHERE id = $1",
        [campaignId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Selected campaign does not exist." });
      }

      if (clientId !== null && result.rows[0].client_id !== clientId) {
        return res.status(400).json({
          message: "The selected campaign does not belong to the selected client.",
        });
      }
    }

    if (userId !== null) {
      const result = await pool.query(
        "SELECT id FROM users WHERE id = $1",
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Selected user does not exist." });
      }
    }

    const result = await pool.query(
      `INSERT INTO notes (client_id, campaign_id, user_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [clientId, campaignId, userId, content.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create note error:", error.message);
    res.status(500).json({ message: "Failed to create note." });
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { content, campaign_id } = req.body;

  const campaignId =
    campaign_id === "" || campaign_id === null || campaign_id === undefined
      ? null
      : Number(campaign_id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid note ID." });
  }

  if (!content || !content.trim()) {
    return res.status(400).json({ message: "Note content is required." });
  }

  if (campaignId !== null && (!Number.isInteger(campaignId) || campaignId <= 0)) {
    return res.status(400).json({ message: "Invalid campaign ID." });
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

    const result = await pool.query(
      `UPDATE notes
       SET content = $1,
           campaign_id = $2
       WHERE id = $3
       RETURNING *`,
      [content.trim(), campaignId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update note error:", error.message);
    res.status(500).json({ message: "Failed to update note." });
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid note ID." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM notes WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.json({
      message: "Note deleted successfully.",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error("Delete note error:", error.message);
    res.status(500).json({ message: "Failed to delete note." });
  }
});

module.exports = router;