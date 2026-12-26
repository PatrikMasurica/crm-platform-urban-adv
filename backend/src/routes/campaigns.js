
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET - Merr të gjitha fushatat me emrin e klientit
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        campaigns.*,
        clients.company_name
      FROM campaigns
      INNER JOIN clients ON campaigns.client_id = clients.id
      ORDER BY campaigns.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get campaigns error:", error);
    res.status(500).json({ message: "Failed to fetch campaigns" });
  }
});

// POST - Krijo fushatë të re
router.post("/", async (req, res) => {
  try {
    const {
      client_id,
      name,
      description,
      budget,
      start_date,
      end_date,
      status
    } = req.body;

    if (!client_id || !name || !name.trim()) {
      return res.status(400).json({
        message: "Client and campaign name are required"
      });
    }

    const result = await pool.query(
      `INSERT INTO campaigns
       (client_id, name, description, budget, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        client_id,
        name.trim(),
        description || null,
        budget || 0,
        start_date || null,
        end_date || null,
        status || "planned"
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create campaign error:", error);
    res.status(500).json({ message: "Failed to create campaign" });
  }
});

module.exports = router;
