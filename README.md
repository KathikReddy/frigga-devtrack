# DevTrack – Project & Issue Management Platform

DevTrack is a full-stack MERN application designed to help developers organize projects, manage issues, track progress, and monitor development activities through an interactive dashboard and Kanban board.

Developed as part of the Frigga Cloud Software Developer Intern Technical Assessment.

## Live Deployment

| Resource | URL |
|---|---|
| Live Application | [Launch DevTrack](https://frigga-devtrack.vercel.app) |
| Backend API | https://frigga-devtrack.onrender.com/api |
| GitHub Repository | [View Source Code](https://github.com/KathikReddy/frigga-devtrack) |

### Hosting Infrastructure

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Version Control | GitHub |

The application is deployed using cloud infrastructure with environment-based configuration, restricted database network access, and configured CORS origins.

**Note:** The backend runs on Render's free tier. The first request after inactivity may take longer due to cold starts.

Users can register a new account to explore the application and its features.

## Key Features

- Secure user registration and login using JWT
- Password hashing using bcrypt
- Project creation, editing, and deletion
- Issue and task management
- Kanban workflow management
- Issue priority and deadline tracking
- Search and filtering
- Interactive dashboard and analytics
- Recent activity tracking
- Overdue issue monitoring
- Light and dark themes
- Responsive user interface
- User-specific data isolation
- Server-side input validation
- Centralized error handling

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Visualization | Recharts |
| Icons | Lucide React |
| Testing | Vitest, Supertest, MongoDB Memory Server |
| Security | Helmet, CORS, Rate Limiting |
| AI Development Tool | Frigga Code0 |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend - Vercel]
    B --> C[Axios REST API Client]
    C --> D[Express API - Render]
    D --> E[Authentication and Validation Middleware]
    E --> F[Controllers and Business Logic]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
```

The frontend and backend are maintained as separate modules. The frontend communicates with the backend through REST APIs. Authentication and ownership checks protect user-specific resources.

## Application Screenshots

### Login

![Login](docs/screenshots/login.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Project Management

![Projects](docs/screenshots/projects.png)

### Issue Management

![Issues](docs/screenshots/issues.png)

### Kanban Board

![Kanban](docs/screenshots/kanban.png)

### Dark Mode

![Dark Mode](docs/screenshots/dark-mode.png)

## Project Structure

```text
frigga-devtrack/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js compatible with the project dependencies
- npm
- Git
- MongoDB Atlas account or local MongoDB instance

### 1. Clone the Repository

```bash
git clone https://github.com/KathikReddy/frigga-devtrack.git
cd frigga-devtrack
```

### 2. Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CORS_ORIGINS=http://localhost:5173
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX=10
```

Replace the MongoDB connection string with your actual database connection URI.

The JWT secret must contain at least 32 characters. Use a securely generated random value.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a separate terminal from the repository root.

```bash
cd frontend
npm ci
```

Create a `.env` file with the following configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

Register a new account to begin managing projects and issues.

## REST API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get authenticated profile |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project details |
| PATCH | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/issues | List and filter issues |
| POST | /api/issues | Create issue |
| GET | /api/issues/:id | Get issue details |
| PATCH | /api/issues/:id | Update issue |
| DELETE | /api/issues/:id | Delete issue |
| GET | /api/dashboard | Retrieve dashboard analytics |
| GET | /api/dashboard/activity | Retrieve recent activity |

Protected endpoints require a valid JWT supplied through the Authorization header.

## Kanban Workflow

Issues can be organized into four development stages:

```mermaid
flowchart LR
    A[To Do] --> B[In Progress]
    B --> C[Testing]
    C --> D[Completed]
```

### Supported Priorities

- Low
- Medium
- High
- Critical

### Supported Issue Types

- Bug
- Feature
- Task

## Automated Testing

The backend includes six automated integration tests using Vitest and Supertest.

MongoDB Memory Server provides an isolated temporary database so that automated testing does not modify production or development data.

Run the tests:

```bash
cd backend
npm test
```

MongoDB Memory Server may download a compatible MongoDB binary during its initial execution.

### Test Coverage

| Test Scenario | Result |
|---|---|
| Registration, login and authenticated profile | Passed |
| Input validation and authentication | Passed |
| Project ownership isolation | Passed |
| Issue CRUD, Kanban, filters and dashboard | Passed |
| Issue ownership isolation | Passed |
| Invalid status and token validation | Passed |

**Result: 6 out of 6 tests passed.**

![Automated Test Results](docs/screenshots/tests.png)

## Build and Quality Verification

| Verification | Result |
|---|---|
| Backend integration tests | 6/6 passed |
| Backend dependency audit | 0 reported vulnerabilities |
| Frontend production build | Successful |
| Frontend lint | 0 errors, 11 warnings |
| Frontend dependency audit | 0 reported vulnerabilities |
| MongoDB Atlas integration | Verified locally |
| Kanban status updates | Verified locally |
| Dashboard analytics | Verified locally |
| Render backend deployment | Successful |
| Vercel frontend deployment | Successful |
| Production CORS configuration | Configured |
| Vercel SPA routing | Configured |

The remaining lint warnings concern React component exports and state updates inside effects. They do not prevent the production build.

Dependency audit results reflect the installed dependencies at the time of verification and are not a guarantee of complete application security.

### Frontend Production Build

```bash
cd frontend
npm run build
```

### Frontend Lint Check

```bash
npm run lint
```

### Dependency Audit

Run the following command separately in the backend and frontend directories:

```bash
npm audit
```

## Frigga Code0 Usage

Frigga Code0 was used as an AI-assisted development tool during the implementation of DevTrack.

### Activity 1 – Repository Analysis and Planning

Code0 was used to analyze the repository structure, identify implementation requirements, and plan the MERN application architecture.

The analysis helped establish the application modules, development workflow, and implementation priorities before development.

### Activity 2 – Backend Development

Code0 assisted with:

- Express application architecture
- MongoDB models
- JWT authentication
- Project and issue management APIs
- Dashboard and activity APIs
- Input validation and error handling
- Initial integration test implementation

The generated backend implementation was subsequently tested and refined during development.

### Activity 3 – Frontend Development

Code0 assisted with:

- React application structure
- Authentication pages
- Protected application routes
- Project and issue management interfaces
- Kanban board
- Dashboard analytics
- Theme management and reusable UI components

The generated frontend implementation was reviewed through manual application testing, production builds, and lint checks.

## Independent Verification and Improvements

The generated implementation was independently reviewed and tested during development.

Additional work included:

- Configuring MongoDB Atlas connectivity
- Introducing MongoDB Memory Server for isolated testing
- Correcting the automated test authentication helper
- Executing all six backend integration tests
- Verifying frontend production builds
- Running frontend lint checks
- Running backend and frontend dependency audits
- Manually verifying project creation and issue creation
- Verifying Kanban updates and dashboard analytics
- Configuring Git ignore rules for environment files
- Maintaining the application in a public GitHub repository
- Deploying the Express backend on Render
- Deploying the React frontend on Vercel
- Troubleshooting production database connectivity
- Configuring MongoDB Atlas network access for Render
- Configuring production CORS origins
- Configuring Vercel SPA routing for internal page navigation
- Documenting local installation and production deployment

AI-generated code was treated as an implementation aid rather than a substitute for testing and verification.

## Production Deployment Configuration

### Backend – Render

| Setting | Value |
|---|---|
| Service Type | Web Service |
| Root Directory | backend |
| Build Command | npm ci --omit=dev |
| Start Command | npm start |
| Branch | main |

Backend environment variables are configured through the Render dashboard.

Required configuration includes:

- NODE_ENV
- PORT
- MONGODB_URI
- JWT_SECRET
- JWT_EXPIRES_IN
- CORS_ORIGINS
- AUTH_RATE_LIMIT_WINDOW_MS
- AUTH_RATE_LIMIT_MAX

MongoDB credentials and JWT secrets are not included in the public repository.

### Frontend – Vercel

| Setting | Value |
|---|---|
| Framework | Vite |
| Root Directory | frontend |
| Install Command | npm ci |
| Build Command | npm run build |
| Output Directory | dist |
| Branch | main |

Frontend environment variable:

```env
VITE_API_URL=https://frigga-devtrack.onrender.com/api
```

Single-page application routing is configured through `frontend/vercel.json`.

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Database – MongoDB Atlas

MongoDB Atlas provides the cloud-hosted database used by the application.

The database network access list includes the outbound IP ranges required by the Render backend.

Database credentials are maintained through backend environment variables.

## Security Considerations

- Passwords are hashed using bcrypt.
- Protected API routes require JWT authentication.
- Resource access is restricted to authenticated owners.
- API inputs are validated on the server.
- Authentication endpoints are rate-limited.
- Helmet provides HTTP security headers.
- Environment variables are excluded from version control.
- Automated tests use an isolated temporary database.
- Production CORS origins are explicitly configured.
- MongoDB Atlas network access is restricted through its IP access list.
- Authentication tokens are maintained in frontend application memory.
- Sensitive backend credentials are not exposed through frontend environment variables.

## Known Limitations

- Render's free-tier backend may experience cold-start delays.
- The frontend currently has 11 non-blocking lint warnings.
- Authentication tokens are stored in memory, so refreshing the application may require signing in again.
- The application currently focuses on individual project and issue management rather than multi-user team collaboration.

## Future Enhancements

- Team collaboration and role-based permissions
- Real-time notifications
- Issue comments and attachments
- Sprint planning
- Advanced reporting
- CI/CD automation
- Additional frontend automated tests
- Improved session persistence
- Further performance and accessibility improvements

## Repository

https://github.com/KathikReddy/frigga-devtrack

## Live Application

https://frigga-devtrack.vercel.app

## Developer

**Challa Sri Venkata Karthik Reddy**

Developed for the Frigga Cloud Software Developer Intern Technical Assessment.
