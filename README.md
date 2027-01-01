# MonitorX: API health and uptime monitoring

## Problem statement
Developers often learn that an API is down from their users. MonitorX checks registered endpoints automatically, records each result and shows failures, recoveries and response times.

## Features
JWT login, monitor create/edit/delete/pause/resume, checks every 30 to 3600 seconds (default 60), dashboard, 24-hour uptime, response-time chart, check history, in-app down and recovery alerts.

## Technology
React, Vite, React Router, Axios, Recharts, Lucide / Node, Express, Mongoose, MongoDB / JWT, bcryptjs, Zod, Helmet, CORS, express-rate-limit, node-cron.

## Architecture
React calls `/api` (proxied by Vite in development) -> Express routes -> controllers -> Mongoose -> MongoDB.
A worker runs every 5 seconds, picks due monitors and checks 5 at a time.

## Folder structure
    backend/src/{config,models,controllers,routes,middleware,services,workers,utils}
    backend/tests
    frontend/src/{components,pages}
    docs

## Setup (Windows CMD)
Needs Node 22.12+ and MongoDB (local or Atlas).

    cd backend
    npm install
    copy .env.example .env
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Put that value in `JWT_SECRET` and set `MONGO_URI` in `.env`. Then run `npm run dev`.

In a second window:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## API
All routes start with `/api`. All except register, login and health need `Authorization: Bearer <token>`.

| Method | Route | Body / result |
|---|---|---|
| POST | /auth/register | name, email, password |
| POST | /auth/login | email, password |
| GET, POST | /auth/me, /auth/logout | current user, log out |
| GET, POST | /monitors | list, or create with name, url, method, interval |
| GET, PUT, DELETE | /monitors/:id | one monitor |
| PATCH | /monitors/:id/pause, /resume | stop or restart checks |
| GET | /monitors/:id/history | last 100 checks and 24h uptime |
| GET | /dashboard/stats | totals, average response, uptime |

Responses: `{ success, data }` or `{ success: false, message }`.

## Testing
`cd backend` then `npm test`. The API test runs only when `MONGO_TEST_URI` is set, and it wipes that database.

## Screenshots
Add screenshots of the dashboard, monitors and details pages.

## Known limitations
- No email notifications or Docker.
- Run one server instance only (the worker is in-process).
- Logout removes the token on the client; it stays valid until it expires (1 day).
- The token is in localStorage, so an XSS bug could expose it.
- Redirects are not followed; a 3xx response counts as UP.
- History is kept for 30 days. Uptime is the share of successful checks in 24 hours.

## Code0 development experience
See [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).
"# MonitorX" 
