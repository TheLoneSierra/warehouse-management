# Warehouse Management System

A full-stack warehouse management application built with **React, TypeScript, Django REST Framework, and PostgreSQL**. It provides a 5×5 warehouse layout, role-based access, pallet loading and unloading, occupancy analytics, and shuttle status visibility.

## Live Demo

- **Frontend:** https://warehouse-management-eta.vercel.app/login
- **Backend API:** https://warehouse-management-api-r3ln.onrender.com
- **API health check:** https://warehouse-management-api-r3ln.onrender.com/api/warehouse/health/

> The backend is hosted on Render and the production database is PostgreSQL on Neon. The frontend is hosted on Vercel. A free Render service may sleep when idle, so its first request after inactivity can take longer.

## Additional Documentation

- [Design Document](DESIGN.md) — system architecture, domain model, roles, deployment design and scope boundaries.
- [AI Usage Disclosure](AI_USAGE.md) — disclosure of AI-assisted development activities and verification.

## Features

- Interactive 5×5 warehouse grid (25 locations).
- A1 reserved as the transfer point; the remaining 24 locations are storage locations.
- Pallet loading and unloading with validation.
- Pallet and warehouse-location details.
- JWT-based authentication.
- Role-based access control for Admin, Auditor, and Technician.
- Admin user management and role assignment.
- Auditor dashboard with current occupancy statistics and seven-day occupancy history.
- Database-backed shuttle status.
- Responsive React and TypeScript frontend.

## User Roles

| Role | Permissions |
|---|---|
| **Admin** | View warehouse information, perform pallet operations, view dashboards, and manage user accounts and roles. |
| **Auditor** | Read-only warehouse access and occupancy dashboard. |
| **Technician** | View warehouse information and perform pallet loading and unloading. |

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT
- django-cors-headers
- Gunicorn

### Database and Deployment
- PostgreSQL (Neon) in production
- SQLite fallback for local development
- Vercel (frontend)
- Render (backend)

## Repository Structure

```text
warehouse-management/
├── backend/
│   ├── config/             # Django project configuration
│   ├── warehouse/          # Warehouse application, APIs, models and tests
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── src/
    ├── tests/
    ├── package.json
    └── vite.config.ts
```

## Local Development Setup

### Prerequisites

- Python 3.13+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/TheLoneSierra/warehouse-management.git
cd warehouse-management
```

### 2. Set up the backend

From the repository root:

**Windows CMD**

```cmd
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**macOS / Linux**

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure backend environment variables

The backend reads the following environment variables:

| Variable | Purpose |
|---|---|
| `DJANGO_SECRET_KEY` | Django secret key. Set a strong, private value. |
| `DJANGO_DEBUG` | Set to `true` for local development; use `false` in production. |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hostnames. |
| `DATABASE_URL` | Optional PostgreSQL connection URL. If omitted, SQLite is used. |
| `SQLITE_PATH` | Optional custom SQLite database file path. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins allowed to call the API. |
| `EVAL_ADMIN_USERNAME`, `EVAL_ADMIN_PASSWORD` | Demo Admin account credentials used by the seed command. |
| `EVAL_AUDITOR_USERNAME`, `EVAL_AUDITOR_PASSWORD` | Demo Auditor account credentials used by the seed command. |
| `EVAL_TECHNICIAN_USERNAME`, `EVAL_TECHNICIAN_PASSWORD` | Demo Technician account credentials used by the seed command. |

Do not commit real secrets, database URLs, or passwords to source control. The demo passwords supplied to the seed command must be 12–128 characters and contain no whitespace.

For local development, set the demo account variables before running the seed command. Example for Windows CMD (replace the example passwords with your own private values):

```cmd
set DJANGO_SECRET_KEY=replace-with-a-long-random-secret
set DJANGO_DEBUG=true
set DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
set CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

set EVAL_ADMIN_USERNAME=demo_admin
set EVAL_ADMIN_PASSWORD=replace-with-a-private-password
set EVAL_AUDITOR_USERNAME=demo_auditor
set EVAL_AUDITOR_PASSWORD=replace-with-a-private-password
set EVAL_TECHNICIAN_USERNAME=demo_technician
set EVAL_TECHNICIAN_PASSWORD=replace-with-a-private-password
```

For PostgreSQL, set `DATABASE_URL` to your PostgreSQL connection URL in the same terminal session before running migrations and seed commands. Never publish the connection URL.

### 4. Apply migrations and seed demo data

```bash
python manage.py migrate
python manage.py seed_demo
```

The seed command creates the 25 warehouse locations, demo users, shuttle record, and seven-day occupancy history. It can be rerun safely.

**Data note:** The seven-day historical occupancy entries are reproducible sample data, not actual historical warehouse measurements. The current occupancy snapshot is based on the database's current state.

### 5. Run the backend

```bash
python manage.py runserver
```

The local API is available at `http://127.0.0.1:8000`.

### 6. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a frontend environment file named `.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the Vite development server:

```bash
npm run dev
```

The frontend is typically available at `http://localhost:5173`.

For production, configure `VITE_API_BASE_URL` in the frontend hosting environment to the deployed backend base URL, then rebuild/redeploy the frontend.

## API Overview

All warehouse endpoints are prefixed with `/api/warehouse/`.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/warehouse/health/` | Public |
| GET | `/api/warehouse/locations/` | Authenticated |
| GET | `/api/warehouse/locations/{location_code}/` | Authenticated |
| POST | `/api/warehouse/pallets/load/` | Admin, Technician |
| POST | `/api/warehouse/pallets/unload/{location_code}/` | Admin, Technician |
| GET / POST | `/api/warehouse/users/` | Admin |
| PATCH / DELETE | `/api/warehouse/users/{user_id}/` | Admin |
| GET | `/api/warehouse/shuttle/status/` | Authenticated |
| GET | `/api/warehouse/dashboard/auditor/` | Admin, Auditor |

Authentication endpoints:

- Obtain JWT tokens: `POST /api/auth/token/`
- Refresh an access token: `POST /api/auth/token/refresh/`
- Get the current authenticated user: `GET /api/auth/me/`

Send the access token on protected requests using:

```http
Authorization: Bearer <access_token>
```

## Testing

### Backend

From the `backend/` directory with the virtual environment activated:

```bash
python manage.py test warehouse
```

### Frontend end-to-end tests

From the `frontend/` directory:

```bash
npx playwright install
npm test
```

The project was locally verified with the backend test suite and the frontend production build and Playwright checks.

## Important Notes

- A1 is reserved as the transfer point and cannot be used for pallet storage.
- The other 24 locations are storage locations.
- Admin and Technician can perform pallet loading and unloading; Auditor access is read-only.
- Shuttle status is stored in the database. No physical shuttle hardware integration or live hardware simulation is included.
- Keep production secrets and demo passwords private. Share evaluator credentials through the assignment submission channel, not in this public repository.
