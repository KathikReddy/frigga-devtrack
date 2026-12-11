\# DevTrack – Project \& Issue Management Platform



DevTrack is a full-stack MERN application designed to help developers organize projects, manage issues, track progress, and monitor development activities through an interactive dashboard and Kanban board.



Developed as part of the Frigga Cloud Software Developer Intern Technical Assessment.



\## Key Features



\- Secure user registration and login using JWT

\- Password hashing using bcrypt

\- Project creation, editing, and deletion

\- Issue and task management

\- Kanban workflow management

\- Issue priority and deadline tracking

\- Search and filtering

\- Interactive dashboard and analytics

\- Recent activity tracking

\- Overdue issue monitoring

\- Light and dark themes

\- Responsive user interface

\- User-specific data isolation

\- Server-side input validation

\- Centralized error handling



\## Technology Stack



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

| Version Control | Git, GitHub |



\## Application Architecture



```mermaid

flowchart TD

&#x20;   A\[User] --> B\[React Frontend]

&#x20;   B --> C\[Axios REST API Client]

&#x20;   C --> D\[Express API]

&#x20;   D --> E\[Authentication and Validation Middleware]

&#x20;   E --> F\[Controllers and Business Logic]

&#x20;   F --> G\[Mongoose Models]

&#x20;   G --> H\[(MongoDB Atlas)]

```



The frontend and backend are maintained as separate modules. The frontend communicates with the backend through REST APIs. Authentication and ownership checks protect user-specific resources.



\## Application Screenshots



\### Login



!\[Login](docs/screenshots/login.png)



\### Dashboard



!\[Dashboard](docs/screenshots/dashboard.png)



\### Project Management



!\[Projects](docs/screenshots/projects.png)



\### Issue Management



!\[Issues](docs/screenshots/issues.png)



\### Kanban Board



!\[Kanban](docs/screenshots/kanban.png)



\### Dark Mode



!\[Dark Mode](docs/screenshots/dark-mode.png)



\## Project Structure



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

│   └── package.json

├── docs/

│   └── screenshots/

├── .gitignore

└── README.md

```



\## Local Installation



\### Prerequisites



\- Node.js

\- npm

\- Git

\- MongoDB Atlas account or local MongoDB instance



\### 1. Clone the Repository



```bash

git clone https://github.com/KathikReddy/frigga-devtrack.git

cd frigga-devtrack

```



\### 2. Backend Setup



```bash

cd backend

npm install

```



Create a `.env` file using `.env.example` as a reference.



```env

NODE\_ENV=development

PORT=5000

MONGODB\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_random\_secret

JWT\_EXPIRES\_IN=1d

CORS\_ORIGINS=http://localhost:5173

AUTH\_RATE\_LIMIT\_WINDOW\_MS=900000

AUTH\_RATE\_LIMIT\_MAX=10

```



Start the backend:



```bash

npm run dev

```



\### 3. Frontend Setup



Open a separate terminal.



```bash

cd frontend

npm install

```



Create a `.env` file using the provided `.env.example` configuration.



Start the frontend:



```bash

npm run dev

```



\### 4. Access the Application



\- Frontend: http://localhost:5173

\- Backend: http://localhost:5000



Register a new account to begin managing projects and issues.



\## REST API Overview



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



Protected endpoints require a valid JWT.



\## Kanban Workflow



Issues can be organized into four development stages:



```mermaid

flowchart LR

&#x20;   A\[To Do] --> B\[In Progress]

&#x20;   B --> C\[Testing]

&#x20;   C --> D\[Completed]

```



Supported priorities:



\- Low

\- Medium

\- High

\- Critical



Supported issue types:



\- Bug

\- Feature

\- Task



\## Automated Testing



The backend includes six automated integration tests using Vitest and Supertest.



MongoDB Memory Server provides an isolated temporary database so that automated testing does not modify production or development data.



Run the tests:



```bash

cd backend

npm test

```



\### Test Coverage



| Test Scenario | Result |

|---|---|

| Registration, login and authenticated profile | Passed |

| Input validation and authentication | Passed |

| Project ownership isolation | Passed |

| Issue CRUD, Kanban, filters and dashboard | Passed |

| Issue ownership isolation | Passed |

| Invalid status and token validation | Passed |



\*\*Result: 6 out of 6 tests passed.\*\*



!\[Automated Test Results](docs/screenshots/tests.png)



\## Build and Quality Verification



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



The remaining lint warnings concern React component exports and state updates inside effects. They do not prevent the production build.



Dependency audit results reflect the installed dependencies at the time of verification and are not a guarantee of complete application security.



\## Frigga Code0 Usage



Frigga Code0 was used as an AI-assisted development tool during the implementation of DevTrack.



\### Activity 1 – Repository Analysis and Planning



Code0 was used to analyze the repository structure, identify implementation requirements, and plan the MERN application architecture.



\### Activity 2 – Backend Development



Code0 assisted with:



\- Express application architecture

\- MongoDB models

\- JWT authentication

\- Project and issue management APIs

\- Input validation and error handling

\- Initial integration test implementation



\### Activity 3 – Frontend Development



Code0 assisted with:



\- React application structure

\- Authentication pages

\- Protected application routes

\- Project and issue management interfaces

\- Kanban board

\- Dashboard analytics

\- Theme management and reusable UI components



\## Independent Verification and Improvements



The generated implementation was independently reviewed and tested during development.



Additional work included:



\- Configuring MongoDB Atlas connectivity

\- Introducing MongoDB Memory Server for isolated testing

\- Correcting the automated test authentication helper

\- Executing all six backend integration tests

\- Verifying frontend production builds

\- Running frontend lint checks

\- Running backend and frontend dependency audits

\- Manually verifying project creation, issue creation, Kanban updates and dashboard analytics

\- Configuring Git ignore rules for environment files

\- Maintaining the application in a public GitHub repository



AI-generated code was treated as an implementation aid rather than a substitute for testing and verification.



\## Security Considerations



\- Passwords are hashed using bcrypt.

\- Protected API routes require JWT authentication.

\- Resource access is restricted to authenticated owners.

\- API inputs are validated on the server.

\- Authentication endpoints are rate-limited.

\- Helmet provides HTTP security headers.

\- Environment variables are excluded from version control.

\- Automated tests use an isolated temporary database.



\## Future Enhancements



\- Team collaboration and role-based permissions

\- Real-time notifications

\- Issue comments and attachments

\- Sprint planning

\- Advanced reporting

\- CI/CD automation



\## Repository



https://github.com/KathikReddy/frigga-devtrack



\## Developer



\*\*Challa Sri Venkata Karthik Reddy\*\*



Developed for the Frigga Cloud Software Developer Intern Technical Assessment.



