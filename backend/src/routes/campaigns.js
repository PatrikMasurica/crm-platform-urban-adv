const express = require("express");
const pool = require("../config/db");

const router = express.Router();

const allowedStatuses = ["planned", "active", "completed", "paused"];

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
        campaigns.*,
        clients.company_name
      FROM campaigns
      INNER JOIN clients ON clients.id = campaigns.client_id
      ORDER BY campaigns.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get campaigns error:", error.message);
    res.status(500).json({ message: "Failed to fetch campaigns." });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid campaign ID." });
  }

  try {
    const result = await pool.query(
      `SELECT campaigns.*, clients.company_name
       FROM campaigns
       INNER JOIN clients ON clients.id = campaigns.client_id
       WHERE campaigns.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get campaign error:", error.message);
    res.status(500).json({ message: "Failed to fetch campaign." });
  }
});

router.post("/", async (req, res) => {
  const {
    client_id,
    name,
    description,
    budget = 0,
    start_date,
    end_date,
    status = "planned",
  } = req.body;

  const clientId = Number(client_id);
  const campaignBudget = Number(budget);

  if (!Number.isInteger(clientId) || clientId <= 0) {
    return res.status(400).json({ message: "A valid client is required." });
  }

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Campaign name is required." });
  }

  if (!Number.isFinite(campaignBudget) || campaignBudget < 0) {
    return res.status(400).json({ message: "Budget must be a valid non-negative number." });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid campaign status." });
  }

  if (!isValidDate(start_date) || !isValidDate(end_date)) {
    return res.status(400).json({ message: "Please provide valid campaign dates." });
  }

  if (start_date && end_date && end_date < start_date) {
    return res.status(400).json({ message: "End date cannot be before start date." });
  }

  try {
    const clientResult = await pool.query(
      "SELECT id FROM clients WHERE id = $1",
      [clientId]
    );

    if (clientResult.rows.length === 0) {
      return res.status(404).json({ message: "Selected client does not exist." });
    }

    const result = await pool.query(
      `INSERT INTO campaigns
        (client_id, name, description, budget, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        clientId,
        name.trim(),
        description?.trim() || null,
        campaignBudget,
        start_date || null,
        end_date || null,
        status,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create campaign error:", error.message);
    res.status(500).json({ message: "Failed to create campaign." });
  }
});

module.exports = router;