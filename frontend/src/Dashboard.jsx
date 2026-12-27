import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboard() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/dashboard`);

      if (!response.ok) {
        throw new Error("Failed to load dashboard data.");
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  function formatMoney(value) {
    const amount = Number(value);

    return new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(Number.isFinite(amount) ? amount : 0);
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-GB", {
      timeZone: "UTC",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function goToCampaigns() {
    if (typeof onNavigate === "function") {
      onNavigate("Campaigns");
    }
  }

  const stats = data?.stats || {};
  const campaigns = data?.recent_campaigns || [];
  const tasks = data?.upcoming_tasks || [];

  const active = campaigns.filter((campaign) => campaign.status === "active").length;
  const planned = campaigns.filter((campaign) => campaign.status === "planned").length;
  const completed = campaigns.filter((campaign) => campaign.status === "completed").length;

  const chartTotal = active + planned + completed;

  const activePercent = chartTotal ? (active / chartTotal) * 100 : 0;
  const plannedPercent = chartTotal ? (planned / chartTotal) * 100 : 0;

  const chartBackground = chartTotal
    ? `conic-gradient(
        #7060df 0% ${activePercent}%,
        #f0ad49 ${activePercent}% ${activePercent + plannedPercent}%,
        #2eaa7b ${activePercent + plannedPercent}% 100%
      )`
    : "#e9eaf1";

  const cards = [
    {
      label: "Total Clients",
      value: stats.total_clients,
      description: "Registered companies",
      icon: "♙",
      color: "purple",
    },
    {
      label: "Total Campaigns",
      value: stats.total_campaigns,
      description: "All advertising campaigns",
      icon: "◈",
      color: "orange",
    },
    {
      label: "Active Campaigns",
      value: stats.active_campaigns,
      description: "Currently running",
      icon: "↗",
      color: "green",
    },
    {
      label: "Pending Tasks",
      value: stats.pending_tasks,
      description: "Awaiting action",
      icon: "☷",
      color: "blue",
    },
    {
      label: "Total Budget",
      value: formatMoney(stats.total_budget),
      description: "Combined campaign budget",
      icon: "€",
      color: "purple",
    },
  ];

  function handleCampaignRowKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goToCampaigns();
    }
  }

  return (
    <div className="dashboard-page">
      <section className="welcome-section">
        <div>
          <h2>Business Overview</h2>
          <p>Track your clients, campaigns and team activity.</p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchDashboard}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Dashboard"}
        </button>
      </section>

      {error && (
        <div className="error-message" role="alert">
          {error}
          <button onClick={fetchDashboard} disabled={loading}>
            Try again
          </button>
        </div>
      )}

      <section className="dashboard-stats">
        {cards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className="stat-top">
              <span>{card.label}</span>
              <div className={`stat-icon ${card.color}`}>{card.icon}</div>
            </div>

            <h3>{loading ? "..." : card.value ?? "—"}</h3>
            <p>{card.description}</p>
          </div>
        ))}
      </section>

      <div className="dashboard-middle">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Campaign Status</h2>
              <p>Distribution of recent campaigns</p>
            </div>
          </div>

          <div className="chart-content">
            <div
              className="donut-chart"
              style={{ background: chartBackground }}
              role="img"
              aria-label={`Active: ${active}, planned: ${planned}, completed: ${completed}`}
            >
              <div className="donut-center">
                <strong>{loading ? "..." : chartTotal}</strong>
                <span>Campaigns</span>
              </div>
            </div>

            <div className="chart-legend">
              <div>
                <span className="legend-dot legend-active"></span>
                Active
                <strong>{loading ? "—" : active}</strong>
              </div>

              <div>
                <span className="legend-dot legend-planned"></span>
                Planned
                <strong>{loading ? "—" : planned}</strong>
              </div>

              <div>
                <span className="legend-dot legend-completed"></span>
                Completed
                <strong>{loading ? "—" : completed}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Upcoming Tasks</h2>
              <p>Open tasks ordered by due date</p>
            </div>

            <button
              className="secondary-button"
              onClick={() => onNavigate?.("Tasks")}
            >
              View all
            </button>
          </div>

          <div className="dashboard-task-list">
            {loading ? (
              <p>Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <p>No open tasks found.</p>
            ) : (
              tasks.map((task) => (
                <div className="dashboard-task" key={task.id}>
                  <div className="dashboard-task-info">
                    <strong>{task.title}</strong>
                    <span>{task.campaign_name || "General"}</span>
                    <small>Due: {formatDate(task.due_date)}</small>
                  </div>

                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="dashboard-panel dashboard-campaigns">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent Campaigns</h2>
            <p>Latest advertising campaigns and budgets</p>
          </div>

          <button className="secondary-button" onClick={goToCampaigns}>
            View all
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>CAMPAIGN</th>
                <th>CLIENT</th>
                <th>BUDGET</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="empty-state">
                    Loading campaigns...
                  </td>
                </tr>
              ) : campaigns.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No campaigns found.
                  </td>
                </tr>
              ) : (
                campaigns.map((campaign) => (
                  <tr
                    key={campaign.id}
                    className="dashboard-campaign-row"
                    onClick={goToCampaigns}
                    onKeyDown={handleCampaignRowKeyDown}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open campaigns to view ${campaign.name}`}
                  >
                    <td>
                      <div className="company-cell">
                        <div className="company-avatar">◈</div>
                        <strong>{campaign.name}</strong>
                      </div>
                    </td>

                    <td>{campaign.company_name || "—"}</td>

                    <td>
                      <strong>{formatMoney(campaign.budget)}</strong>
                    </td>

                    <td>
                      <span className={`status-badge status-${campaign.status}`}>
                        <span className="status-dot"></span>
                        {campaign.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
