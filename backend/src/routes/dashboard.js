const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [stats, campaigns, tasks] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM clients)
            AS total_clients,
          (SELECT COUNT(*)::int FROM campaigns)
            AS total_campaigns,
          (SELECT COUNT(*)::int FROM campaigns
           WHERE status = 'active')
            AS active_campaigns,
          (SELECT COUNT(*)::int FROM tasks
           WHERE status = 'pending')
            AS pending_tasks,
          (SELECT COALESCE(SUM(budget), 0)::float
           FROM campaigns)
            AS total_budget
      `),

      pool.query(`
        SELECT
          c.id,
          c.name,
          c.status,
          c.budget,
          cl.company_name
        FROM campaigns c
        LEFT JOIN clients cl ON cl.id = c.client_id
        ORDER BY c.id DESC
        LIMIT 5
      `),

      pool.query(`
        SELECT
          t.id,
          t.title,
          t.status,
          t.priority,
          t.due_date,
          c.name AS campaign_name
        FROM tasks t
        LEFT JOIN campaigns c ON c.id = t.campaign_id
        WHERE t.status <> 'completed'
        ORDER BY t.due_date ASC NULLS LAST
        LIMIT 5
      `),
    ]);

    res.json({
      stats: stats.rows[0],
      recent_campaigns: campaigns.rows,
      upcoming_tasks: tasks.rows,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load dashboard",
    });
  }
});

module.exports = router;