import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Dashboard from "./Dashboard";

const API_URL = "http://localhost:5000/api";

function App() {
  const [clients, setClients] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(true);

  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Overview");
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const [search, setSearch] = useState("");
  const [campaignSearch, setCampaignSearch] = useState("");
  const [campaignStatusFilter, setCampaignStatusFilter] = useState("");
  const [taskSearch, setTaskSearch] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState("");
  const [taskPriorityFilter, setTaskPriorityFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);

  const [saving, setSaving] = useState(false);
  const [campaignSaving, setCampaignSaving] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);

  const [form, setForm] = useState({
    company_name: "", contact_person: "", email: "", phone: "", status: "active",
  });
  const [campaignForm, setCampaignForm] = useState({
    client_id: "", name: "", description: "", budget: "",
    start_date: "", end_date: "", status: "planned",
  });
  const [taskForm, setTaskForm] = useState({
    campaign_id: "", title: "", description: "", priority: "medium",
    due_date: "", status: "pending",
  });
  const [noteForm, setNoteForm] = useState({ content: "", campaign_id: "" });

  async function fetchClients() {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/clients`);
      if (!response.ok) throw new Error("Nuk arritëm t'i marrim klientët.");
      setClients(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCampaigns() {
    try {
      setCampaignLoading(true);
      const response = await fetch(`${API_URL}/campaigns`);
      if (!response.ok) throw new Error("Nuk arritëm t'i marrim fushatat.");
      setCampaigns(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setCampaignLoading(false);
    }
  }

  async function fetchTasks() {
    try {
      setTaskLoading(true);
      const response = await fetch(`${API_URL}/tasks`);
      if (!response.ok) throw new Error("Nuk arritëm t'i marrim detyrat.");
      setTasks(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setTaskLoading(false);
    }
  }

  async function fetchNotes() {
    try {
      setNotesLoading(true);
      const response = await fetch(`${API_URL}/notes`);
      if (!response.ok) throw new Error("Nuk arritëm t'i marrim shënimet.");
      setNotes(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setNotesLoading(false);
    }
  }

  useEffect(() => {
    fetchClients();
    fetchCampaigns();
    fetchTasks();
    fetchNotes();
  }, []);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return clients.filter((client) =>
      [client.company_name, client.contact_person, client.email].some(
        (value) => String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [clients, search]);

  const filteredCampaigns = useMemo(() => {
    const query = campaignSearch.trim().toLowerCase();
    return campaigns.filter((campaign) =>
      [campaign.name, campaign.company_name].some(
        (value) => String(value ?? "").toLowerCase().includes(query)
      ) && (!campaignStatusFilter || campaign.status === campaignStatusFilter)
    );
  }, [campaigns, campaignSearch, campaignStatusFilter]);

  const filteredTasks = useMemo(() => {
    const query = taskSearch.trim().toLowerCase();
    return tasks.filter((task) =>
      [task.title, task.campaign_name, task.company_name].some(
        (value) => String(value ?? "").toLowerCase().includes(query)
      ) && (!taskStatusFilter || task.status === taskStatusFilter)
        && (!taskPriorityFilter || task.priority === taskPriorityFilter)
    );
  }, [tasks, taskSearch, taskStatusFilter, taskPriorityFilter]);

  const activeClients = clients.filter((client) => client.status === "active").length;
  const totalCampaigns = campaigns.length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      const response = await fetch(`${API_URL}/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Nuk u shtua klienti.");
      setForm({ company_name: "", contact_person: "", email: "", phone: "", status: "active" });
      setShowModal(false);
      await fetchClients();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCampaignSubmit(event) {
    event.preventDefault();
    try {
      setCampaignSaving(true);
      setError("");
      const response = await fetch(`${API_URL}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...campaignForm,
          client_id: Number(campaignForm.client_id),
          budget: Number(campaignForm.budget || 0),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Nuk u krijua fushata.");
      setCampaignForm({
        client_id: "", name: "", description: "", budget: "",
        start_date: "", end_date: "", status: "planned",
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

  async function handleTaskSubmit(event) {
    event.preventDefault();
    try {
      setTaskSaving(true);
      setError("");
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...taskForm, campaign_id: Number(taskForm.campaign_id) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Nuk u krijua detyra.");
      setTaskForm({
        campaign_id: "", title: "", description: "", priority: "medium",
        due_date: "", status: "pending",
      });
      setShowTaskModal(false);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setTaskSaving(false);
    }
  }

  async function handleTaskStatusChange(taskId, newStatus) {
    try {
      setError("");
      const response = await fetch(`${API_URL}/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Statusi nuk u ndryshua.");
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function openCreateNoteModal() {
    setError("");
    setEditingNoteId(null);
    setNoteForm({ content: "", campaign_id: "" });
    setShowNoteModal(true);
  }

  function openEditNoteModal(note) {
    setError("");
    setEditingNoteId(note.id);
    setNoteForm({
      content: note.content,
      campaign_id: note.campaign_id ? String(note.campaign_id) : "",
    });
    setShowNoteModal(true);
  }

  async function handleNoteSubmit(event) {
    event.preventDefault();
    try {
      setNoteSaving(true);
      setError("");
      const isEditing = editingNoteId !== null;
      const response = await fetch(
        isEditing ? `${API_URL}/notes/${editingNoteId}` : `${API_URL}/notes`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: noteForm.content,
            campaign_id: noteForm.campaign_id ? Number(noteForm.campaign_id) : null,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Shënimi nuk u ruajt.");
      setShowNoteModal(false);
      setEditingNoteId(null);
      setNoteForm({ content: "", campaign_id: "" });
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setNoteSaving(false);
    }
  }

  async function handleDeleteNote(noteId) {
    if (!window.confirm("A je i sigurt që dëshiron ta fshish këtë shënim?")) return;
    try {
      setError("");
      const response = await fetch(`${API_URL}/notes/${noteId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Shënimi nuk u fshi.");
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    }
  }

  function changePage(page) {
    setActivePage(page);
    setSelectedCampaign(null);
    setError("");
    setSearch("");
    setCampaignSearch("");
    setCampaignStatusFilter("");
    setTaskSearch("");
    setTaskStatusFilter("");
    setTaskPriorityFilter("");
  }

  function openCampaignDetails(campaign) {
    setSelectedCampaign(campaign);
    setError("");
  }

  function formatDate(date) {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC" });
  }

  const selectedCampaignTasks = selectedCampaign
    ? tasks.filter((task) => String(task.campaign_id) === String(selectedCampaign.id))
    : [];
  const selectedCampaignNotes = selectedCampaign
    ? notes.filter((note) => String(note.campaign_id) === String(selectedCampaign.id))
    : [];

  const navigation = [
    ["Overview", "▦"], ["Clients", "♙"], ["Campaigns", "◈"],
    ["Tasks", "☷"], ["Notes", "▤"],
  ];

  return (
    <div className="crm-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">U</div>
          <div><h2>Urban<span>CRM</span></h2><p>Advertising Management</p></div>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="navigation">
          {navigation.map(([page, symbol]) => (
            <button
              key={page}
              className={activePage === page ? "nav-item active" : "nav-item"}
              onClick={() => changePage(page)}
            >
              <span>{symbol}</span> {page}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-label">SYSTEM</div>
          <button className="nav-item"><span>⚙</span> Settings</button>
          <div className="profile">
            <div className="avatar">PA</div>
            <div className="profile-info"><strong>Admin User</strong><span>Administrator</span></div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              Workspace / {selectedCampaign ? "Campaign Details" : activePage}
            </div>
            <h1>
              {selectedCampaign
                ? selectedCampaign.name
                : activePage === "Overview" ? "Dashboard" : activePage}
            </h1>
          </div>
          <div className="topbar-right">
            <div className="date-label">◷ &nbsp; December 2026</div>
            <button className="notification-button" aria-label="Notifications">♧<span></span></button>
            <div className="top-avatar">PA</div>
          </div>
        </header>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {selectedCampaign ? (
          <section className="clients-section campaign-details-page">
            <div className="section-heading">
              <div>
                <h2>Campaign Details</h2>
                <p>Complete information and related activities for this campaign.</p>
              </div>
              <button className="secondary-button" onClick={() => setSelectedCampaign(null)}>
                ← Back to Campaigns
              </button>
            </div>

            <div className="campaign-detail-grid">
              <div className="campaign-detail-card">
                <span>CLIENT</span>
                <strong>{selectedCampaign.company_name || "—"}</strong>
              </div>
              <div className="campaign-detail-card">
                <span>BUDGET</span>
                <strong>€{Number(selectedCampaign.budget || 0).toLocaleString("en-US")}</strong>
              </div>
              <div className="campaign-detail-card">
                <span>START DATE</span>
                <strong>{formatDate(selectedCampaign.start_date)}</strong>
              </div>
              <div className="campaign-detail-card">
                <span>END DATE</span>
                <strong>{formatDate(selectedCampaign.end_date)}</strong>
              </div>
            </div>

            <div className="campaign-detail-status">
              <span>CAMPAIGN STATUS</span>
              <span className={`status-badge ${
                selectedCampaign.status === "active"
                  ? "status-active"
                  : selectedCampaign.status === "completed"
                  ? "status-completed"
                  : "status-planned"
              }`}>
                <span className="status-dot"></span>{selectedCampaign.status}
              </span>
            </div>

            <div className="campaign-detail-description">
              <h3>Description</h3>
              <p>{selectedCampaign.description || "No description available."}</p>
            </div>

            <section className="campaign-related-section">
              <div className="section-heading">
                <div>
                  <h2>Related Tasks</h2>
                  <p>{selectedCampaignTasks.length} tasks connected to this campaign.</p>
                </div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>TASK</th><th>PRIORITY</th><th>DUE DATE</th><th>STATUS</th></tr>
                  </thead>
                  <tbody>
                    {selectedCampaignTasks.length === 0 ? (
                      <tr><td colSpan="4" className="empty-state">No tasks for this campaign yet.</td></tr>
                    ) : selectedCampaignTasks.map((task) => (
                      <tr key={task.id}>
                        <td>
                          <div className="task-name-cell">
                            <strong>{task.title}</strong>
                            <span>{task.description || "No description"}</span>
                          </div>
                        </td>
                        <td><span className={`priority-badge priority-${task.priority}`}>{task.priority}</span></td>
                        <td>{formatDate(task.due_date)}</td>
                        <td>
                          <select
                            className={`task-status-select task-${task.status}`}
                            value={task.status}
                            aria-label={`Status of ${task.title}`}
                            onChange={(event) => handleTaskStatusChange(task.id, event.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="campaign-related-section">
              <div className="section-heading">
                <div>
                  <h2>Related Notes</h2>
                  <p>{selectedCampaignNotes.length} notes connected to this campaign.</p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => {
                    setEditingNoteId(null);
                    setNoteForm({ content: "", campaign_id: String(selectedCampaign.id) });
                    setShowNoteModal(true);
                  }}
                >
                  + Add Note
                </button>
              </div>
              <div className="campaign-notes-list">
                {selectedCampaignNotes.length === 0 ? (
                  <p className="empty-state">No notes for this campaign yet.</p>
                ) : selectedCampaignNotes.map((note) => (
                  <div className="campaign-note-card" key={note.id}>
                    <p>{note.content}</p>
                    <div>
                      <span>{formatDate(note.created_at)}</span>
                      <button className="note-edit-button" onClick={() => openEditNoteModal(note)}>Edit</button>
                      <button className="note-delete-button" onClick={() => handleDeleteNote(note.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </section>
        ) : activePage === "Overview" ? (
          <Dashboard onNavigate={changePage} />
        ) : activePage === "Clients" ? (
          <>
            <section className="welcome-section">
              <div><h2>Client Management</h2><p>Manage and keep track of your company clients.</p></div>
              <button className="primary-button" onClick={() => { setError(""); setShowModal(true); }}>
                <span>＋</span> Add New Client
              </button>
            </section>
            <section className="stats-grid">
              {[
                ["Total Clients", loading ? "..." : clients.length, "Registered companies", "♙", "purple"],
                ["Active Clients", loading ? "..." : activeClients, "Currently active", "✓", "green"],
                ["Total Campaigns", campaignLoading ? "..." : totalCampaigns, "Across all clients", "◈", "orange"],
                ["Completed Tasks", taskLoading ? "..." : completedTasks, "Successfully completed", "✓", "green"],
              ].map(([label, value, description, symbol, color]) => (
                <div className="stat-card" key={label}>
                  <div className="stat-top"><span>{label}</span><div className={`stat-icon ${color}`}>{symbol}</div></div>
                  <h3>{value}</h3><p>{description}</p>
                </div>
              ))}
            </section>
            <section className="clients-section">
              <div className="section-heading">
                <div><h2>All Clients</h2><p>Manage your client relationships and information.</p></div>
                <button className="secondary-button" onClick={fetchClients}>↻ Refresh</button>
              </div>
              <div className="table-toolbar filter-toolbar">
                <div className="search-box">
                  <span>⌕</span>
                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
                {search && <button className="secondary-button" onClick={() => setSearch("")}>Clear Search</button>}
                <span className="results-count">{filteredClients.length} of {clients.length} clients</span>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>COMPANY</th><th>CONTACT PERSON</th><th>EMAIL</th><th>PHONE</th><th>CAMPAIGNS</th><th>STATUS</th></tr></thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="6" className="empty-state">Loading clients...</td></tr>
                    ) : filteredClients.length === 0 ? (
                      <tr><td colSpan="6" className="empty-state">No clients found.</td></tr>
                    ) : filteredClients.map((client) => (
                      <tr key={client.id}>
                        <td>
                          <div className="company-cell">
                            <div className="company-avatar">{(client.company_name || "?").charAt(0).toUpperCase()}</div>
                            <strong>{client.company_name}</strong>
                          </div>
                        </td>
                        <td>{client.contact_person || "—"}</td>
                        <td>{client.email || "—"}</td>
                        <td>{client.phone || "—"}</td>
                        <td><span className="campaign-count">{client.campaigns_count || 0}</span></td>
                        <td>
                          <span className={`status-badge ${client.status === "active" ? "status-active" : "status-inactive"}`}>
                            <span className="status-dot"></span>{client.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : activePage === "Campaigns" ? (
          <section className="clients-section campaign-section">
            <div className="section-heading">
              <div><h2>All Campaigns</h2><p>Manage advertising campaigns and budgets.</p></div>
              <button className="primary-button" onClick={() => { setError(""); setShowCampaignModal(true); }}>
                + New Campaign
              </button>
            </div>
            <div className="table-toolbar filter-toolbar">
              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search campaigns..."
                  value={campaignSearch}
                  onChange={(event) => setCampaignSearch(event.target.value)}
                />
              </div>
              <select
                className="filter-select"
                aria-label="Campaign status"
                value={campaignStatusFilter}
                onChange={(event) => setCampaignStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
              {(campaignSearch || campaignStatusFilter) && (
                <button
                  className="secondary-button"
                  onClick={() => { setCampaignSearch(""); setCampaignStatusFilter(""); }}
                >
                  Clear Filters
                </button>
              )}
              <span className="results-count">{filteredCampaigns.length} of {campaigns.length} campaigns</span>
              <button className="secondary-button" onClick={fetchCampaigns}>↻ Refresh</button>
            </div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>CAMPAIGN</th><th>CLIENT</th><th>BUDGET</th><th>START DATE</th><th>END DATE</th><th>STATUS</th></tr></thead>
                <tbody>
                  {campaignLoading ? (
                    <tr><td colSpan="6" className="empty-state">Loading campaigns...</td></tr>
                  ) : filteredCampaigns.length === 0 ? (
                    <tr><td colSpan="6" className="empty-state">No campaigns found.</td></tr>
                  ) : filteredCampaigns.map((campaign) => (
                    <tr
                      key={campaign.id}
                      className="campaign-clickable-row"
                      onClick={() => openCampaignDetails(campaign)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openCampaignDetails(campaign);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Open campaign ${campaign.name}`}
                    >
                      <td>
                        <div className="company-cell">
                          <div className="company-avatar">◈</div>
                          <strong>{campaign.name}</strong>
                          <span className="campaign-row-hint">View details →</span>
                        </div>
                      </td>
                      <td>{campaign.company_name || "—"}</td>
                      <td><strong>€{Number(campaign.budget).toLocaleString("en-US")}</strong></td>
                      <td>{formatDate(campaign.start_date)}</td>
                      <td>{formatDate(campaign.end_date)}</td>
                      <td>
                        <span className={`status-badge ${
                          campaign.status === "active"
                            ? "status-active"
                            : campaign.status === "completed"
                            ? "status-completed"
                            : "status-planned"
                        }`}>
                          <span className="status-dot"></span>{campaign.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : activePage === "Tasks" ? (
          <section className="clients-section task-section">
            <div className="section-heading">
              <div><h2>Task Management</h2><p>Organize tasks and track campaign progress.</p></div>
              <button
                className="primary-button"
                disabled={campaigns.length === 0}
                onClick={() => { setError(""); setShowTaskModal(true); }}
              >
                + New Task
              </button>
            </div>
            <div className="task-summary">
              {[
                ["Total Tasks", tasks.length],
                ["Pending", tasks.filter((task) => task.status === "pending").length],
                ["In Progress", tasks.filter((task) => task.status === "in_progress").length],
                ["Completed", completedTasks],
              ].map(([label, value]) => (
                <div className="task-summary-card" key={label}><span>{label}</span><h3>{value}</h3></div>
              ))}
            </div>
            <div className="section-heading task-list-heading">
              <div><h2>All Tasks</h2><p>View and update your team's tasks.</p></div>
              <button className="secondary-button" onClick={fetchTasks}>↻ Refresh</button>
            </div>
            <div className="table-toolbar filter-toolbar">
              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={taskSearch}
                  onChange={(event) => setTaskSearch(event.target.value)}
                />
              </div>
              <select
                className="filter-select"
                aria-label="Task status"
                value={taskStatusFilter}
                onChange={(event) => setTaskStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                className="filter-select"
                aria-label="Task priority"
                value={taskPriorityFilter}
                onChange={(event) => setTaskPriorityFilter(event.target.value)}
              >
                <option value="">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              {(taskSearch || taskStatusFilter || taskPriorityFilter) && (
                <button
                  className="secondary-button"
                  onClick={() => {
                    setTaskSearch("");
                    setTaskStatusFilter("");
                    setTaskPriorityFilter("");
                  }}
                >
                  Clear Filters
                </button>
              )}
              <span className="results-count">{filteredTasks.length} of {tasks.length} tasks</span>
            </div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>TASK</th><th>CAMPAIGN</th><th>CLIENT</th><th>PRIORITY</th><th>DUE DATE</th><th>STATUS</th></tr></thead>
                <tbody>
                  {taskLoading ? (
                    <tr><td colSpan="6" className="empty-state">Loading tasks...</td></tr>
                  ) : filteredTasks.length === 0 ? (
                    <tr><td colSpan="6" className="empty-state">No tasks found.</td></tr>
                  ) : filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <div className="task-name-cell">
                          <strong>{task.title}</strong>
                          <span>{task.description || "No description"}</span>
                        </div>
                      </td>
                      <td>{task.campaign_name || "—"}</td>
                      <td>{task.company_name || "—"}</td>
                      <td><span className={`priority-badge priority-${task.priority}`}>{task.priority}</span></td>
                      <td>{formatDate(task.due_date)}</td>
                      <td>
                        <select
                          className={`task-status-select task-${task.status}`}
                          aria-label={`Status of ${task.title}`}
                          value={task.status}
                          onChange={(event) => handleTaskStatusChange(task.id, event.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : activePage === "Notes" ? (
          <section className="clients-section notes-section">
            <div className="section-heading">
              <div><h2>Notes Management</h2><p>Keep important information and campaign updates in one place.</p></div>
              <button className="primary-button" onClick={openCreateNoteModal}>+ New Note</button>
            </div>
            <div className="task-summary">
              {[
                ["Total Notes", notes.length],
                ["Campaign Notes", notes.filter((note) => note.campaign_id != null).length],
                ["General Notes", notes.filter((note) => note.campaign_id == null).length],
                ["Latest Activity", notes.length > 0 ? formatDate(notes[0].created_at) : "—"],
              ].map(([label, value]) => (
                <div className="task-summary-card" key={label}><span>{label}</span><h3>{value}</h3></div>
              ))}
            </div>
            <div className="section-heading task-list-heading">
              <div><h2>All Notes</h2><p>Manage your business notes and important updates.</p></div>
              <button className="secondary-button" onClick={fetchNotes}>↻ Refresh</button>
            </div>
            <div className="table-toolbar">
              <span className="results-count">{notes.length} notes</span>
            </div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>NOTE</th><th>CAMPAIGN</th><th>CLIENT</th><th>CREATED</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {notesLoading ? (
                    <tr><td colSpan="5" className="empty-state">Loading notes...</td></tr>
                  ) : notes.length === 0 ? (
                    <tr><td colSpan="5" className="empty-state">No notes found. Create your first note.</td></tr>
                  ) : notes.map((note) => (
                    <tr key={note.id}>
                      <td><div className="note-content-cell"><strong>{note.content}</strong></div></td>
                      <td>{note.campaign_name || "General"}</td>
                      <td>{note.company_name || "—"}</td>
                      <td>{formatDate(note.created_at)}</td>
                      <td>
                        <div className="note-actions">
                          <button className="note-edit-button" onClick={() => openEditNoteModal(note)}>Edit</button>
                          <button className="note-delete-button" onClick={() => handleDeleteNote(note.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        <footer className="footer">
          <span>© 2026 Urban Advertising CRM</span>
          <span>Built for smarter business management.</span>
        </footer>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><h2>Add New Client</h2><p>Enter the company information below.</p></div>
              <button className="close-button" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label>Company Name *
                <input required value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  placeholder="e.g. Urban Company" />
              </label>
              <label>Contact Person
                <input value={form.contact_person}
                  onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                  placeholder="Full name" />
              </label>
              <label>Email Address
                <input type="email" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="company@email.com" />
              </label>
              <label>Phone Number
                <input value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+383 ..." />
              </label>
              <label>Status
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? "Saving..." : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCampaignModal && (
        <div className="modal-overlay" onClick={() => setShowCampaignModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><h2>New Campaign</h2><p>Enter the advertising campaign details.</p></div>
              <button className="close-button" onClick={() => setShowCampaignModal(false)}>×</button>
            </div>
            <form onSubmit={handleCampaignSubmit}>
              <label>Campaign Name *
                <input required value={campaignForm.name}
                  onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                  placeholder="e.g. Summer Promotion" />
              </label>
              <label>Client *
                <select required value={campaignForm.client_id}
                  onChange={(e) => setCampaignForm({ ...campaignForm, client_id: e.target.value })}>
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>{client.company_name}</option>
                  ))}
                </select>
              </label>
              <label>Description
                <input value={campaignForm.description}
                  onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                  placeholder="Campaign description" />
              </label>
              <label>Budget (€) *
                <input required type="number" min="0" value={campaignForm.budget}
                  onChange={(e) => setCampaignForm({ ...campaignForm, budget: e.target.value })}
                  placeholder="e.g. 5000" />
              </label>
              <label>Start Date
                <input type="date" value={campaignForm.start_date}
                  onChange={(e) => setCampaignForm({ ...campaignForm, start_date: e.target.value })} />
              </label>
              <label>End Date
                <input type="date" value={campaignForm.end_date}
                  onChange={(e) => setCampaignForm({ ...campaignForm, end_date: e.target.value })} />
              </label>
              <label>Status
                <select value={campaignForm.status}
                  onChange={(e) => setCampaignForm({ ...campaignForm, status: e.target.value })}>
                  <option value="planned">Planned</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowCampaignModal(false)}>Cancel</button>
                <button type="submit" className="primary-button" disabled={campaignSaving}>
                  {campaignSaving ? "Saving..." : "Save Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><h2>Create New Task</h2><p>Add a task to one of your campaigns.</p></div>
              <button className="close-button" onClick={() => setShowTaskModal(false)}>×</button>
            </div>
            <form onSubmit={handleTaskSubmit}>
              <label>Task Title *
                <input required value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Prepare advertising design" />
              </label>
              <label>Campaign *
                <select required value={taskForm.campaign_id}
                  onChange={(e) => setTaskForm({ ...taskForm, campaign_id: e.target.value })}>
                  <option value="">Select a campaign</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>{campaign.name}</option>
                  ))}
                </select>
              </label>
              <label>Description
                <input value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Describe the task" />
              </label>
              <label>Priority
                <select value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <label>Due Date
                <input type="date" value={taskForm.due_date}
                  onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="primary-button" disabled={taskSaving}>
                  {taskSaving ? "Saving..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNoteModal && (
        <div className="modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>{editingNoteId !== null ? "Edit Note" : "Create New Note"}</h2>
                <p>Save important information about your business.</p>
              </div>
              <button className="close-button" onClick={() => setShowNoteModal(false)}>×</button>
            </div>
            <form onSubmit={handleNoteSubmit}>
              <label>Note Content *
                <textarea required rows="5" value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Write your note here..." />
              </label>
              <label>Related Campaign
                <select value={noteForm.campaign_id}
                  onChange={(e) => setNoteForm({ ...noteForm, campaign_id: e.target.value })}>
                  <option value="">General Note (No Campaign)</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>{campaign.name}</option>
                  ))}
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowNoteModal(false)}>Cancel</button>
                <button type="submit" className="primary-button" disabled={noteSaving}>
                  {noteSaving ? "Saving..." : editingNoteId !== null ? "Update Note" : "Save Note"}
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
