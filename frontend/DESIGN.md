# System Design — Warehouse Management System

## 1. Overview

The Warehouse Management System is a full-stack application for managing warehouse locations, pallet movement, user permissions, shuttle status and occupancy reporting.

The application uses a React and TypeScript frontend with a Django REST Framework backend.

## 2. Architecture

The application follows a client-server architecture.

- **Frontend:** React, TypeScript and Vite.
- **Backend:** Django REST Framework.
- **Authentication:** JWT access and refresh tokens.
- **Communication:** REST APIs over HTTP/HTTPS.
- **Database:** SQLite with configurable database file location.

The frontend communicates with the backend through a shared Axios API client.

## 3. Frontend Structure

```text
src/
├── assets/
├── components/
│   ├── Header.tsx
│   ├── Layout.tsx
│   ├── LocationDetailsModal.tsx
│   ├── ProtectedRoute.tsx
│   └── Sidebar.tsx
├── context/
│   └── AuthContext.tsx
├── pages/
│   ├── Dashboard.tsx
│   ├── Login.tsx
│   ├── Shuttle.tsx
│   ├── Users.tsx
│   └── Warehouse.tsx
├── services/
│   └── api.ts
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

### Main responsibilities

- `AuthContext.tsx`: Handles authentication state and user session information.
- `ProtectedRoute.tsx`: Restricts access to authenticated users and authorized roles.
- `api.ts`: Centralizes Axios configuration and attaches JWT access tokens to requests.
- `Warehouse.tsx`: Displays warehouse locations and supports pallet operations.
- `Dashboard.tsx`: Displays occupancy statistics and historical information.
- `Users.tsx`: Provides administrative user management.
- `Shuttle.tsx`: Displays shuttle status.
- `LocationDetailsModal.tsx`: Displays details of a selected warehouse location.

## 4. Warehouse Layout

The warehouse uses a 5×5 grid with columns A–E and rows 1–5.

- A1 is reserved as the transfer point.
- The remaining 24 locations are storage locations.
- Free and occupied locations are visually distinguished.
- Selecting an occupied location displays its pallet information.

## 5. User Roles and Authorization

| Role       | Permissions                                                        |
| ---------- | ------------------------------------------------------------------ |
| Admin      | Warehouse access, loading/unloading, dashboard and user management |
| Auditor    | Read-only warehouse access and occupancy dashboard                 |
| Technician | Warehouse access and pallet loading/unloading                      |

Authorization is enforced by the backend API. Frontend route protection provides role-appropriate navigation and access behavior.

## 6. Authentication Flow

1. The user submits login credentials.
2. The frontend requests JWT tokens from the backend.
3. Authentication information is used to establish the user session.
4. The API client attaches the access token to protected requests.
5. Protected routes check authentication and role permissions.
6. Logout clears the stored authentication information.

## 7. Data Flow

1. The user interacts with a frontend page.
2. The page calls the shared Axios API client.
3. The API client sends the request to the Django REST API.
4. The backend validates authentication, permissions and input.
5. The backend reads or updates database records.
6. The response is returned to the frontend.
7. The UI updates to reflect the latest data.

## 8. Dashboard and Occupancy History

The dashboard displays current warehouse occupancy statistics and seven-day occupancy history.

Historical seed values are reproducible sample data rather than actual historical measurements. The current snapshot reflects the current database occupancy.

## 9. Shuttle Status

Shuttle information is retrieved from the backend and stored in the database. The application displays the available status information without integrating with physical shuttle hardware.

## 10. Testing

Frontend end-to-end tests use Playwright. Backend API and permission tests use Django REST Framework's test framework.

The frontend tests cover authentication, protected routes and role-based access behavior.
