
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET - Merr të gjithë klientët
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.*,
        COUNT(camp.id)::int AS campaigns_count
      FROM clients c
      LEFT JOIN campaigns camp ON camp.client_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get clients error:", error);
    res.status(500).json({ message: "Failed to fetch clients" });
  }
});

// GET - Merr një klient sipas ID-së
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM clients WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get client error:", error);
    res.status(500).json({ message: "Failed to fetch client" });
  }
});

// POST - Shto klient të ri
router.post("/", async (req, res) => {
  try {
    const {
      company_name,
      contact_person,
      email,
      phone,
      status
    } = req.body;

    if (!company_name || !company_name.trim()) {
      return res.status(400).json({
        message: "Company name is required"
      });
    }

    const result = await pool.query(
      `INSERT INTO clients
       (company_name, contact_person, email, phone, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        company_name.trim(),
        contact_person || null,
        email || null,
        phone || null,
        status || "active"
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create client error:", error);
    res.status(500).json({ message: "Failed to create client" });
  }
});

module.exports = router;
