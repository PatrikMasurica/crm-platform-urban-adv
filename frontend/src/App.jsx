
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  // DATA
  const [clients, setClients] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [campaignLoading, setCampaignLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(true);

  // GENERAL STATE
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState("Overview");

  // MODALS
  const [showModal, setShowModal] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);

  // SAVING STATES
  const [saving, setSaving] = useState(false);
  const [campaignSaving, setCampaignSaving] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);

  const [editingNoteId, setEditingNoteId] = useState(null);

  // CLIENT FORM
  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    email: "",
    phone: "",
    status: "active",
  });

  // CAMPAIGN FORM
  const [campaignForm, setCampaignForm] = useState({
    client_id: "",
    name: "",
    description: "",
    budget: "",
    start_date: "",
    end_date: "",
    status: "planned",
  });

  // TASK FORM
  const [taskForm, setTaskForm] = useState({
    campaign_id: "",
    title: "",
    description: "",
    priority: "medium",
    due_date: "",
    status: "pending",
  });

  // NOTE FORM
  const [noteForm, setNoteForm] = useState({
    content: "",
    campaign_id: "",
  });

  // FETCH CLIENTS
  async function fetchClients() {
    try {
      setLoading(true);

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

  // FETCH CAMPAIGNS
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

  // FETCH TASKS
  async function fetchTasks() {
    try {
      setTaskLoading(true);

      const response = await fetch(`${API_URL}/tasks`);

      if (!response.ok) {
        throw new Error("Nuk arritëm t'i marrim detyrat.");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setTaskLoading(false);
    }
  }

  // FETCH NOTES
  async function fetchNotes() {
    try {
      setNotesLoading(true);

      const response = await fetch(`${API_URL}/notes`);

      if (!response.ok) {
        throw new Error("Nuk arritëm t'i marrim shënimet.");
      }

      const data = await response.json();
      setNotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setNotesLoading(false);
    }
  }

  // INITIAL DATA
  useEffect(() => {
    fetchClients();
    fetchCampaigns();
    fetchTasks();
    fetchNotes();
  }, []);

  // SEARCH CLIENTS
  const filteredClients = useMemo(() => {
    return clients.filter((client) =>
      (client.company_name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [clients, search]);

  // DASHBOARD STATISTICS
  const activeClients = clients.filter(
    (client) => client.status === "active"
  ).length;

  const totalCampaigns = campaigns.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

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
        throw new Error(data.message || data.error || "Nuk u shtua klienti.");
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
          client_id: Number(campaignForm.client_id),
          budget: Number(campaignForm.budget || 0),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Nuk u krijua fushata.");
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

  // CREATE TASK
  async function handleTaskSubmit(event) {
    event.preventDefault();

    try {
      setTaskSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...taskForm,
          campaign_id: Number(taskForm.campaign_id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Nuk u krijua detyra.");
      }

      setTaskForm({
        campaign_id: "",
        title: "",
        description: "",
        priority: "medium",
        due_date: "",
        status: "pending",
      });

      setShowTaskModal(false);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setTaskSaving(false);
    }
  }

  // UPDATE TASK STATUS
  async function handleTaskStatusChange(taskId, newStatus) {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/tasks/${taskId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Statusi nuk u ndryshua.");
      }

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  // OPEN CREATE NOTE MODAL
  function openCreateNoteModal() {
    setEditingNoteId(null);

    setNoteForm({
      content: "",
      campaign_id: "",
    });

    setShowNoteModal(true);
  }

  // OPEN EDIT NOTE MODAL
  function openEditNoteModal(note) {
    setEditingNoteId(note.id);

    setNoteForm({
      content: note.content,
      campaign_id: note.campaign_id
        ? String(note.campaign_id)
        : "",
    });

    setShowNoteModal(true);
  }

  // CREATE OR UPDATE NOTE
  async function handleNoteSubmit(event) {
    event.preventDefault();

    try {
      setNoteSaving(true);
      setError("");

      const isEditing = Boolean(editingNoteId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/notes/${editingNoteId}`
          : `${API_URL}/notes`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: noteForm.content,
            campaign_id: noteForm.campaign_id
              ? Number(noteForm.campaign_id)
              : null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Shënimi nuk u ruajt.");
      }

      setShowNoteModal(false);
      setEditingNoteId(null);

      setNoteForm({
        content: "",
        campaign_id: "",
      });

      await fetchNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setNoteSaving(false);
    }
  }

  // DELETE NOTE
  async function handleDeleteNote(noteId) {
    const confirmed = window.confirm(
      "A je i sigurt që dëshiron ta fshish këtë shënim?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/notes/${noteId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Shënimi nuk u fshi.");
      }

      await fetchNotes();
    } catch (err) {
      setError(err.message);
    }
  }

  // PAGE NAVIGATION
  function changePage(page) {
    setActivePage(page);
    setError("");
  }

  // DATE FORMAT
  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      timeZone: "UTC",
    });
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
            className={activePage === "Overview" ? "nav-item active" : "nav-item"}
            onClick={() => changePage("Overview")}
          >
            <span>▦</span> Overview
          </button>

          <button
            className={activePage === "Clients" ? "nav-item active" : "nav-item"}
            onClick={() => changePage("Clients")}
          >
            <span>♙</span> Clients
          </button>

          <button
            className={activePage === "Campaigns" ? "nav-item active" : "nav-item"}
            onClick={() => changePage("Campaigns")}
          >
            <span>◈</span> Campaigns
          </button>

          <button
            className={activePage === "Tasks" ? "nav-item active" : "nav-item"}
            onClick={() => changePage("Tasks")}
          >
            <span>☷</span> Tasks
          </button>

          <button
            className={activePage === "Notes" ? "nav-item active" : "nav-item"}
            onClick={() => changePage("Notes")}
          >
            <span>▤</span> Notes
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
                  <span>Completed Tasks</span>
                  <div className="stat-icon green">✓</div>
                </div>

                <h3>{taskLoading ? "..." : completedTasks}</h3>
                <p>Successfully completed</p>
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
                                {(client.company_name || "?")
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
          /* CAMPAIGNS */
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
                            {Number(campaign.budget).toLocaleString("en-US")}
                          </strong>
                        </td>

                        <td>{formatDate(campaign.start_date)}</td>
                        <td>{formatDate(campaign.end_date)}</td>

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
        ) : activePage === "Tasks" ? (
          /* TASKS */
          <section className="clients-section task-section">
            <div className="section-heading">
              <div>
                <h2>Task Management</h2>
                <p>Organize tasks and track campaign progress.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowTaskModal(true)}
                disabled={campaigns.length === 0}
              >
                + New Task
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
                <button onClick={fetchTasks}>Try again</button>
              </div>
            )}

            <div className="task-summary">
              <div className="task-summary-card">
                <span>Total Tasks</span>
                <h3>{tasks.length}</h3>
              </div>

              <div className="task-summary-card">
                <span>Pending</span>
                <h3>
                  {tasks.filter((task) => task.status === "pending").length}
                </h3>
              </div>

              <div className="task-summary-card">
                <span>In Progress</span>
                <h3>
                  {tasks.filter((task) => task.status === "in_progress").length}
                </h3>
              </div>

              <div className="task-summary-card">
                <span>Completed</span>
                <h3>{completedTasks}</h3>
              </div>
            </div>

            <div className="section-heading task-list-heading">
              <div>
                <h2>All Tasks</h2>
                <p>View and update your team's tasks.</p>
              </div>

              <button
                className="secondary-button"
                onClick={fetchTasks}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="table-toolbar">
              <span className="results-count">
                {tasks.length} tasks
              </span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>TASK</th>
                    <th>CAMPAIGN</th>
                    <th>CLIENT</th>
                    <th>PRIORITY</th>
                    <th>DUE DATE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {taskLoading ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        Loading tasks...
                      </td>
                    </tr>
                  ) : tasks.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        No tasks found.
                      </td>
                    </tr>
                  ) : (
                    tasks.map((task) => (
                      <tr key={task.id}>
                        <td>
                          <div className="task-name-cell">
                            <strong>{task.title}</strong>
                            <span>{task.description || "No description"}</span>
                          </div>
                        </td>

                        <td>{task.campaign_name || "—"}</td>
                        <td>{task.company_name || "—"}</td>

                        <td>
                          <span
                            className={`priority-badge priority-${task.priority}`}
                          >
                            {task.priority}
                          </span>
                        </td>

                        <td>{formatDate(task.due_date)}</td>

                        <td>
                          <select
                            className={`task-status-select task-${task.status}`}
                            value={task.status}
                            onChange={(event) =>
                              handleTaskStatusChange(
                                task.id,
                                event.target.value
                              )
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : activePage === "Notes" ? (
          /* NOTES */
          <section className="clients-section notes-section">
            <div className="section-heading">
              <div>
                <h2>Notes Management</h2>
                <p>Keep important information and campaign updates in one place.</p>
              </div>

              <button
                className="primary-button"
                onClick={openCreateNoteModal}
              >
                + New Note
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
                <button onClick={fetchNotes}>Try again</button>
              </div>
            )}

            <div className="task-summary">
              <div className="task-summary-card">
                <span>Total Notes</span>
                <h3>{notes.length}</h3>
              </div>

              <div className="task-summary-card">
                <span>Campaign Notes</span>
                <h3>
                  {notes.filter((note) => note.campaign_id !== null).length}
                </h3>
              </div>

              <div className="task-summary-card">
                <span>General Notes</span>
                <h3>
                  {notes.filter((note) => note.campaign_id === null).length}
                </h3>
              </div>

              <div className="task-summary-card">
                <span>Latest Activity</span>
                <h3>
                  {notes.length > 0
                    ? formatDate(notes[0].created_at)
                    : "—"}
                </h3>
              </div>
            </div>

            <div className="section-heading task-list-heading">
              <div>
                <h2>All Notes</h2>
                <p>Manage your business notes and important updates.</p>
              </div>

              <button
                className="secondary-button"
                onClick={fetchNotes}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="table-toolbar">
              <span className="results-count">
                {notes.length} notes
              </span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>NOTE</th>
                    <th>CAMPAIGN</th>
                    <th>CLIENT</th>
                    <th>CREATED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {notesLoading ? (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        Loading notes...
                      </td>
                    </tr>
                  ) : notes.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        No notes found. Create your first note.
                      </td>
                    </tr>
                  ) : (
                    notes.map((note) => (
                      <tr key={note.id}>
                        <td>
                          <div className="note-content-cell">
                            <strong>{note.content}</strong>
                          </div>
                        </td>

                        <td>{note.campaign_name || "General"}</td>
                        <td>{note.company_name || "—"}</td>
                        <td>{formatDate(note.created_at)}</td>

                        <td>
                          <div className="note-actions">
                            <button
                              className="note-edit-button"
                              onClick={() => openEditNoteModal(note)}
                            >
                              Edit
                            </button>

                            <button
                              className="note-delete-button"
                              onClick={() => handleDeleteNote(note.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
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
                  disabled={campaignSaving}
                >
                  {campaignSaving ? "Saving..." : "Save Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW TASK MODAL */}
      {showTaskModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowTaskModal(false)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Create New Task</h2>
                <p>Add a task to one of your campaigns.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowTaskModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleTaskSubmit}>
              <label>
                Task Title *
                <input
                  required
                  value={taskForm.title}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      title: event.target.value,
                    })
                  }
                  placeholder="e.g. Prepare advertising design"
                />
              </label>

              <label>
                Campaign *
                <select
                  required
                  value={taskForm.campaign_id}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      campaign_id: event.target.value,
                    })
                  }
                >
                  <option value="">Select a campaign</option>

                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Description
                <input
                  value={taskForm.description}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe the task"
                />
              </label>

              <label>
                Priority
                <select
                  value={taskForm.priority}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      priority: event.target.value,
                    })
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label>
                Due Date
                <input
                  type="date"
                  value={taskForm.due_date}
                  onChange={(event) =>
                    setTaskForm({
                      ...taskForm,
                      due_date: event.target.value,
                    })
                  }
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowTaskModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={taskSaving}
                >
                  {taskSaving ? "Saving..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW / EDIT NOTE MODAL */}
      {showNoteModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowNoteModal(false)}
        >
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editingNoteId ? "Edit Note" : "Create New Note"}
                </h2>
                <p>Save important information about your business.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowNoteModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleNoteSubmit}>
              <label>
                Note Content *
                <textarea
                  required
                  rows="5"
                  value={noteForm.content}
                  onChange={(event) =>
                    setNoteForm({
                      ...noteForm,
                      content: event.target.value,
                    })
                  }
                  placeholder="Write your note here..."
                />
              </label>

              <label>
                Related Campaign
                <select
                  value={noteForm.campaign_id}
                  onChange={(event) =>
                    setNoteForm({
                      ...noteForm,
                      campaign_id: event.target.value,
                    })
                  }
                >
                  <option value="">General Note (No Campaign)</option>

                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowNoteModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={noteSaving}
                >
                  {noteSaving
                    ? "Saving..."
                    : editingNoteId
                      ? "Update Note"
                      : "Save Note"}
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
