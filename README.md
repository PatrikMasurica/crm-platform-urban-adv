# Urban Advertising CRM

A full-stack CRM prototype for managing clients, advertising campaigns, tasks, and notes.

## Features

- Dashboard with key statistics, recent campaigns, and upcoming tasks
- Client management
- Advertising campaign management
- Campaign details
- Task management with status updates
- Notes linked to campaigns
- Search and filtering
- PostgreSQL database integration

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- PostgreSQL
- pg
- CORS
- dotenv

## Project Structure

```text
crm-platform-urban-adv/
├── backend/
│   ├── config/
│   ├── routes/
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
├── docker-compose.yml
└── README.md
```

## Requirements

- Node.js
- npm
- Docker Desktop

## Installation and Setup

### 1. Clone or open the project

Open the project folder in VS Code.

### 2. Start PostgreSQL

Make sure Docker Desktop is running.

From the project root, execute:

```bash
docker compose up -d
```

PostgreSQL is configured to run locally on port `5433`.

### 3. Start the Backend

Open a terminal:

```bash
cd backend
npm install
```

Configure your `.env` file with the database credentials required by `backend/config/db.js`.

Start the backend:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

### 4. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

The frontend communicates with the backend through:

```text
http://localhost:5000/api
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API and database connection |
| GET | `/api/dashboard` | Get dashboard statistics and data |
| GET | `/api/clients` | Get all clients |
| POST | `/api/clients` | Create a client |
| GET | `/api/clients/:id` | Get client details |
| GET | `/api/campaigns` | Get all campaigns |
| POST | `/api/campaigns` | Create a campaign |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get task details |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| GET | `/api/notes` | Get all notes |
| GET | `/api/notes/:id` | Get note details |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

## Health Check

To verify that the backend and database are connected, visit:

```text
http://localhost:5000/api/health
```

A successful response should look similar to:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## Notes

- This project is a CRM prototype developed for demonstration and evaluation purposes.
- Docker must be running before using the application.
- Database credentials should be stored in environment variables.
- Do not commit `.env` files or private credentials to version control.
