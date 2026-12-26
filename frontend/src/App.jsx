
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [clients, setClients] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  const [loading, setLoading] = useState(true);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState("Overview");

  const [showModal, setShowModal] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);

  const [saving, setSaving] = useState(false);
  const [campaignSaving, setCampaignSaving] = useState(false);

  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    email: "",
    phone: "",
    status: "active",
  });

  const [campaignForm, setCampaignForm] = useState({
    client_id: "",
    name: "",
    description: "",
    budget: "",
    start_date: "",
    end_date: "",
    status: "planned",
  });

  // GET CLIENTS
  async function fetchClients() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/clients`);

      if (!response.ok) {
        throw new Error("Nuk arritëm t'i marrim klientët.");
      }

      const data = await response.json();
      setClients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // GET CAMPAIGNS
  async function fetchCampaigns() {
    try {
      setCampaignLoading(true);

      const response = await fetch(`${API_URL}/campaigns`);

      if (!response.ok) {
        throw new Error("Nuk arritëm t'i marrim fushatat.");
      }

      const data = await response.json();
      setCampaigns(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCampaignLoading(false);
    }
  }

  useEffect(() => {
    fetchClients();
    fetchCampaigns();
  }, []);

  // SEARCH CLIENTS
  const filteredClients = useMemo(() => {
    return clients.filter((client) =>
      client.company_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [clients, search]);

  const activeClients = clients.filter(
    (client) => client.status === "active"
  ).length;

  const totalCampaigns = campaigns.length;

  // CREATE CLIENT
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/clients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nuk u shtua klienti.");
      }

      setForm({
        company_name: "",
        contact_person: "",
        email: "",
        phone: "",
        status: "active",
      });

      setShowModal(false);
      await fetchClients();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // CREATE CAMPAIGN
  async function handleCampaignSubmit(event) {
    event.preventDefault();

    try {
      setCampaignSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/campaigns`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...campaignForm,
          budget: Number(campaignForm.budget || 0),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Nuk u krijua fushata.");
      }

      setCampaignForm({
        client_id: "",
        name: "",
        description: "",
        budget: "",
        start_date: "",
        end_date: "",
        status: "planned",
      });

      setShowCampaignModal(false);
      await fetchCampaigns();
      await fetchClients();
    } catch (err) {
      setError(err.message);
    } finally {
      setCampaignSaving(false);
    }
  }

  function changePage(page) {
    setActivePage(page);
    setError("");
  }

  return (
    <div className="crm-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">U</div>

          <div>
            <h2>
              Urban<span>CRM</span>
            </h2>
            <p>Advertising Management</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          <button
            className={
              activePage === "Overview" ? "nav-item active" : "nav-item"
            }
            onClick={() => changePage("Overview")}
          >
            <span>▦</span> Overview
          </button>

          <button
            className={
              activePage === "Clients" ? "nav-item active" : "nav-item"
            }
            onClick={() => changePage("Clients")}
          >
            <span>♙</span> Clients
          </button>

          <button
            className={
              activePage === "Campaigns" ? "nav-item active" : "nav-item"
            }
            onClick={() => changePage("Campaigns")}
          >
            <span>◈</span> Campaigns
          </button>

          <button
            className={
              activePage === "Tasks" ? "nav-item active" : "nav-item"
            }
            onClick={() => changePage("Tasks")}
          >
            <span>☷</span> Tasks
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">SYSTEM</div>

          <button className="nav-item">
            <span>⚙</span> Settings
          </button>

          <div className="profile">
            <div className="avatar">PA</div>

            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>

            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              Workspace / {activePage}
            </div>

            <h1>
              {activePage === "Overview" ? "Dashboard" : activePage}
            </h1>
          </div>

          <div className="topbar-right">
            <div className="date-label">◷ &nbsp; December 2026</div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              ♧
              <span></span>
            </button>

            <div className="top-avatar">PA</div>
          </div>
        </header>

        {/* OVERVIEW AND CLIENTS */}
        {activePage === "Overview" || activePage === "Clients" ? (
          <>
            <section className="welcome-section">
              <div>
                <h2>
                  {activePage === "Overview"
                    ? "Good evening, Admin 👋"
                    : "Client Management"}
                </h2>

                <p>
                  {activePage === "Overview"
                    ? "Here is what's happening with your business today."
                    : "Manage and keep track of your company clients."}
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowModal(true)}
              >
                <span>＋</span> Add New Client
              </button>
            </section>

            {error && (
              <div className="error-message">
                {error}
                <button onClick={fetchClients}>Try again</button>
              </div>
            )}

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Clients</span>
                  <div className="stat-icon purple">♙</div>
                </div>

                <h3>{loading ? "..." : clients.length}</h3>
                <p>Registered companies</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Active Clients</span>
                  <div className="stat-icon green">✓</div>
                </div>

                <h3>{loading ? "..." : activeClients}</h3>
                <p>Currently active</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Campaigns</span>
                  <div className="stat-icon orange">◈</div>
                </div>

                <h3>{campaignLoading ? "..." : totalCampaigns}</h3>
                <p>Across all clients</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Database Status</span>
                  <div className="stat-icon green">⌘</div>
                </div>

                <h3 className="connected-text">Connected</h3>
                <p>PostgreSQL database</p>
              </div>
            </section>

            <section className="clients-section">
              <div className="section-heading">
                <div>
                  <h2>
                    {activePage === "Overview"
                      ? "Recent Clients"
                      : "All Clients"}
                  </h2>

                  <p>
                    Manage your client relationships and information.
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={fetchClients}
                >
                  ↻ Refresh
                </button>
              </div>

              <div className="table-toolbar">
                <div className="search-box">
                  <span>⌕</span>

                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <span className="results-count">
                  {filteredClients.length} clients
                </span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>COMPANY</th>
                      <th>CONTACT PERSON</th>
                      <th>EMAIL</th>
                      <th>PHONE</th>
                      <th>CAMPAIGNS</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          Loading clients...
                        </td>
                      </tr>
                    ) : filteredClients.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No clients found.
                        </td>
                      </tr>
                    ) : (
                      filteredClients.map((client) => (
                        <tr key={client.id}>
                          <td>
                            <div className="company-cell">
                              <div className="company-avatar">
                                {client.company_name
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <strong>{client.company_name}</strong>
                            </div>
                          </td>

                          <td>{client.contact_person || "—"}</td>
                          <td>{client.email || "—"}</td>
                          <td>{client.phone || "—"}</td>

                          <td>
                            <span className="campaign-count">
                              {client.campaigns_count || 0}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status-badge ${
                                client.status === "active"
                                  ? "status-active"
                                  : "status-inactive"
                              }`}
                            >
                              <span className="status-dot"></span>
                              {client.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : activePage === "Campaigns" ? (
          /* CAMPAIGNS PAGE */
          <section className="clients-section campaign-section">
            <div className="section-heading">
              <div>
                <h2>All Campaigns</h2>
                <p>Manage advertising campaigns and budgets.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowCampaignModal(true)}
              >
                + New Campaign
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
                <button onClick={fetchCampaigns}>Try again</button>
              </div>
            )}

            <div className="table-toolbar">
              <span className="results-count">
                {campaigns.length} campaigns
              </span>

              <button
                className="secondary-button"
                onClick={fetchCampaigns}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>CAMPAIGN</th>
                    <th>CLIENT</th>
                    <th>BUDGET</th>
                    <th>START DATE</th>
                    <th>END DATE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {campaignLoading ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        Loading campaigns...
                      </td>
                    </tr>
                  ) : campaigns.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        No campaigns found.
                      </td>
                    </tr>
                  ) : (
                    campaigns.map((campaign) => (
                      <tr key={campaign.id}>
                        <td>
                          <div className="company-cell">
                            <div className="company-avatar">◈</div>
                            <strong>{campaign.name}</strong>
                          </div>
                        </td>

                        <td>{campaign.company_name || "—"}</td>

                        <td>
                          <strong>
                            €
                            {Number(campaign.budget).toLocaleString(
                              "en-US"
                            )}
                          </strong>
                        </td>

                        <td>
                          {campaign.start_date
                            ? new Date(
                                campaign.start_date
                              ).toLocaleDateString("en-GB", {
                                timeZone: "UTC",
                              })
                            : "—"}
                        </td>

                        <td>
                          {campaign.end_date
                            ? new Date(
                                campaign.end_date
                              ).toLocaleDateString("en-GB", {
                                timeZone: "UTC",
                              })
                            : "—"}
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              campaign.status === "active"
                                ? "status-active"
                                : campaign.status === "completed"
                                  ? "status-completed"
                                  : "status-planned"
                            }`}
                          >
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
        ) : (
          /* OTHER MODULES */
          <section className="coming-soon">
            <div className="coming-icon">◈</div>
            <h2>{activePage} module</h2>
            <p>This module is coming soon.</p>
          </section>
        )}

        <footer className="footer">
          <span>© 2026 Urban Advertising CRM</span>
          <span>Built for smarter business management.</span>
        </footer>
      </main>

      {/* ADD CLIENT MODAL */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Add New Client</h2>
                <p>Enter the company information below.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Company Name *
                <input
                  required
                  value={form.company_name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      company_name: event.target.value,
                    })
                  }
                  placeholder="e.g. Urban Company"
                />
              </label>

              <label>
                Contact Person
                <input
                  value={form.contact_person}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      contact_person: event.target.value,
                    })
                  }
                  placeholder="Full name"
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      email: event.target.value,
                    })
                  }
                  placeholder="company@email.com"
                />
              </label>

              <label>
                Phone Number
                <input
                  value={form.phone}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      phone: event.target.value,
                    })
                  }
                  placeholder="+383 ..."
                />
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value,
                    })
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW CAMPAIGN MODAL */}
      {showCampaignModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCampaignModal(false)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>New Campaign</h2>
                <p>Enter the advertising campaign details.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowCampaignModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCampaignSubmit}>
              <label>
                Campaign Name *
                <input
                  required
                  value={campaignForm.name}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="e.g. Summer Promotion"
                />
              </label>

              <label>
                Client *
                <select
                  required
                  value={campaignForm.client_id}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      client_id: event.target.value,
                    })
                  }
                >
                  <option value="">Select a client</option>

                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.company_name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Description
                <input
                  value={campaignForm.description}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Campaign description"
                />
              </label>

              <label>
                Budget (€) *
                <input
                  required
                  type="number"
                  min="0"
                  value={campaignForm.budget}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      budget: event.target.value,
                    })
                  }
                  placeholder="e.g. 5000"
                />
              </label>

              <label>
                Start Date
                <input
                  type="date"
                  value={campaignForm.start_date}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      start_date: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  value={campaignForm.end_date}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      end_date: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Status
                <select
                  value={campaignForm.status}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      status: event.target.value,
                    })
                  }
                >
                  <option value="planned">Planned</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowCampaignModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={campaignSaving || clients.length === 0}
                >
                  {campaignSaving ? "Saving..." : "Save Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
