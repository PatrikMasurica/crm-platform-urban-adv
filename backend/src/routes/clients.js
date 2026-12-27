const express = require("express");
const pool = require("../config/db");

const router = express.Router();

const allowedStatuses = ["active", "inactive"];

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.*,
        COUNT(camp.id)::INTEGER AS campaigns_count
      FROM clients c
      LEFT JOIN campaigns camp ON camp.client_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get clients error:", error.message);
    res.status(500).json({ message: "Failed to fetch clients." });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid client ID." });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM clients WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Client not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get client error:", error.message);
    res.status(500).json({ message: "Failed to fetch client." });
  }
});

router.post("/", async (req, res) => {
  const {
    company_name,
    contact_person,
    email,
    phone,
    status = "active",
  } = req.body;

  if (!company_name || !company_name.trim()) {
    return res.status(400).json({ message: "Company name is required." });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid client status." });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Invalid email address." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO clients
        (company_name, contact_person, email, phone, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        company_name.trim(),
        contact_person?.trim() || null,
        email?.trim() || null,
        phone?.trim() || null,
        status,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create client error:", error.message);
    res.status(500).json({ message: "Failed to create client." });
  }
});

module.exports = router;