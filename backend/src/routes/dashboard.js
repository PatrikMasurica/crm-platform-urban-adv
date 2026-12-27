const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [
      clientsResult,
      campaignsResult,
      activeCampaignsResult,
      tasksResult,
      budgetResult,
      recentCampaignsResult,
      upcomingTasksResult,
    ] = await Promise.all([
      pool.query("SELECT COUNT(*)::INTEGER AS total FROM clients"),

      pool.query("SELECT COUNT(*)::INTEGER AS total FROM campaigns"),

      pool.query(`
        SELECT COUNT(*)::INTEGER AS total
        FROM campaigns
        WHERE status = 'active'
      `),

      pool.query(`
        SELECT COUNT(*)::INTEGER AS total
        FROM tasks
        WHERE status = 'pending'
      `),

      pool.query(`
        SELECT COALESCE(SUM(budget), 0) AS total
        FROM campaigns
      `),

      pool.query(`
        SELECT
          campaigns.id,
          campaigns.name,
          campaigns.status,
          campaigns.budget,
          campaigns.start_date,
          campaigns.end_date,
          campaigns.created_at,
          clients.company_name
        FROM campaigns
        INNER JOIN clients ON clients.id = campaigns.client_id
        ORDER BY campaigns.created_at DESC
        LIMIT 5
      `),

      pool.query(`
        SELECT
          tasks.id,
          tasks.title,
          tasks.status,
          tasks.priority,
          tasks.due_date,
          campaigns.name AS campaign_name
        FROM tasks
        LEFT JOIN campaigns ON campaigns.id = tasks.campaign_id
        WHERE tasks.status != 'completed'
        ORDER BY tasks.due_date ASC NULLS LAST, tasks.created_at DESC
        LIMIT 5
      `),
    ]);

    res.json({
      stats: {
        total_clients: clientsResult.rows[0].total,
        total_campaigns: campaignsResult.rows[0].total,
        active_campaigns: activeCampaignsResult.rows[0].total,
        pending_tasks: tasksResult.rows[0].total,
        total_budget: Number(budgetResult.rows[0].total),
      },
      recent_campaigns: recentCampaignsResult.rows,
      upcoming_tasks: upcomingTasksResult.rows,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);
    res.status(500).json({ message: "Failed to load dashboard data." });
  }
});

module.exports = router;