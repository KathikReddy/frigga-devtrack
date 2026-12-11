# DevTrack API

The backend is a CommonJS Express API backed by MongoDB and Mongoose. Express app construction is in `src/app.js`; `src/server.js` validates runtime configuration, connects to MongoDB, and starts listening.

## Setup

1. Copy `.env.example` to `.env` and set a unique `JWT_SECRET` of at least 32 characters. Configure `MONGODB_URI` for the application database and `CORS_ORIGINS` as a comma-separated origin allowlist.
2. Start a local MongoDB service for development and tests. Tests use only `MONGODB_TEST_URI` (defaulting to the local `devtrack_test` database), refuse non-local or non-test database names, and drop that test database after the suite. Never point it at production data.
3. Run `npm install`, `npm run dev`, `npm start`, `npm test`, or `npm audit` from this folder.

## Endpoints

All API routes are under `/api`; protected routes require `Authorization: Bearer <token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register and receive a JWT |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Current profile |
| GET, POST | `/api/projects` | List owned projects (supports `search`) or create one |
| GET, PATCH, DELETE | `/api/projects/:projectId` | Read or manage an owned project |
| GET, POST | `/api/issues` | List accessible issues with filters or create one |
| GET, PATCH, DELETE | `/api/issues/:issueId` | Read or manage an issue through its owned project |
| GET | `/api/dashboard` | Counts, overdue issues, and recent activity |
| GET | `/api/dashboard/activity` | Recent activity (`limit` 1–100) |

Issue list filters include `projectId`, `type` (`bug`, `feature`, `task`), `priority` (`low`, `medium`, `high`, `critical`), `status` (`To Do`, `In Progress`, `Testing`, `Completed`), `search`, `dueBefore`, and `dueAfter`; pagination uses `page` and `limit`.
