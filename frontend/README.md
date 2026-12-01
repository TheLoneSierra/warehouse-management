# Warehouse Management System — Frontend

React, TypeScript and Vite frontend for the Warehouse Management System.

## Features

- JWT-based authentication
- Role-based navigation and route protection
- Interactive 5×5 warehouse layout
- Pallet loading and unloading for Admin and Technician roles
- Pallet and location details
- Admin/Auditor occupancy dashboard with seven-day history
- Shuttle status monitoring
- Admin user management
- Responsive interface
- Playwright end-to-end tests

## Technology Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React
- Playwright

## Prerequisites

- Node.js and npm
- Backend API running and accessible
- Chromium browser installed through Playwright

## Setup

From the repository root:

```bash
cd frontend
npm install
```

## Environment Variables

Create a `.env` file in the frontend directory when running locally.

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

The frontend uses the API base URL configured in `src/services/api.ts`. The default local API URL is `http://127.0.0.1:8000`.

For deployment, configure the API URL to point to the hosted backend.

## Run the Application

```bash
npm run dev
```

The Vite development server normally runs at:

`http://localhost:5173`

## Production Build

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Lint

```bash
npm run lint
```

## Automated Tests

Install the Playwright Chromium browser if it is not already installed:

```bash
npx playwright install chromium
```

Run the end-to-end tests:

```bash
npm test
```

The test suite covers authentication, protected routes, and role-based access for Admin, Auditor and Technician users.

The Playwright configuration generates a JSON report at:

`test-results/results.json`

To specify a different report path:

```bash
set PLAYWRIGHT_JSON_OUTPUT_FILE=test-results/results.json
npm test
```

The UI base URL can be configured through `UI_BASE_URL` or `BASE_URL`. The API and frontend servers must be started separately before running tests.

## Demo Accounts

Demo usernames and passwords are configured through the backend's `seed_demo` management command. Obtain the credentials from the assignment submission details or the evaluator configuration. Do not commit passwords to this repository.

## Related Documentation

- [System Design](DESIGN.md)
- [AI Usage](AI_USAGE.md)
- [Backend Setup and API Documentation](../backend/README.md)
