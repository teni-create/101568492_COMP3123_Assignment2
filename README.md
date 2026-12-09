# COMP3123 Assignment 2 — Employee Management

Full-stack employee workspace built on the secured Assignment 1 API. The backend keeps JWT authentication and server-side employee ownership. The React frontend adds sign-up and sign-in, protected routes, employee CRUD, API-backed search, and profile-picture upload.

## Project layout

```text
101568492_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── backend/                 Express API and MongoDB integration
└── frontend/                React, Vite, React Router, and Axios
```

## Run the complete app with Docker Compose

1. Install Docker Desktop and make sure it is running.
2. Copy `.env.example` to `.env` in this folder. Replace `JWT_SECRET` with a private random value of at least 32 bytes. Keep `.env` out of GitHub and screenshots.
3. From this folder, run:

   ```bash
   docker compose up --build
   ```

4. Open the frontend at <http://localhost:8081>. The API health check is <http://localhost:3000/health>.
5. Create an account through the Signup screen. Log in, add employee records, and try the department and position filters.
6. Stop the containers with `Control+C`, then run `docker compose down` when finished. Data remains in Docker volumes. To remove the database and uploaded pictures permanently, run `docker compose down -v`.

MongoDB is reachable by the backend only; the browser communicates with the API through Axios. Inside Compose, the API uses `mongodb://mongo:27017/comp3123_assignment1`. The browser uses `http://localhost:3000/api/v1`.

## Run the apps locally without Compose

Prerequisites: Node.js 24, npm, and a running MongoDB instance.

Backend:

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGODB_URI and a private JWT_SECRET.
npm start
```

Frontend, in another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Vite prints the local frontend URL. The default CORS origin is `http://localhost:5173`. For another frontend URL, set `CORS_ORIGIN` in the backend environment to that exact origin. The final CORS configuration does not use a wildcard.

## API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/v1/user/signup` | Public |
| POST | `/api/v1/user/login` | Public |
| GET | `/api/v1/emp/employees` | JWT required; current user's employees |
| POST | `/api/v1/emp/employees` | JWT required; multipart form data |
| GET | `/api/v1/emp/employees/search?department=...&position=...` | JWT required; current user's employees |
| GET | `/api/v1/emp/employees/:eid` | JWT required; owner only |
| PUT | `/api/v1/emp/employees/:eid` | JWT required; multipart form data; owner only |
| DELETE | `/api/v1/emp/employees?eid=...` | JWT required; owner only |
| GET | `/health` | Public |

Employee pictures use the `profile_picture` file field. The API accepts JPEG, PNG, and WebP images up to 2 MB, creates a UUID filename, checks the file signature, and serves stored files from `/uploads`. Search text is escaped before use in a case-insensitive regular expression. Queries always include the authenticated user's ID.

## Security notes

- Passwords remain bcrypt-hashed. The backend signs JWTs; Axios attaches them as bearer tokens.
- The frontend stores the JWT in `localStorage` so the session survives refresh, as allowed in the assignment. Do not put secrets in frontend environment variables.
- The backend sets employee ownership from the authenticated user, rejects client-supplied ownership, and scopes list/search/read/update/delete operations by owner.
- CORS uses the configured frontend origin and permits `Authorization`. Helmet allows cross-origin display of the API's uploaded images.
- Login and signup retain the Assignment 1 rate limits. The frontend displays rate-limit and validation errors.
- `.env` files, dependency folders, and local logs/uploads are excluded from Git.

## Evidence to capture for D2L

Capture real screens and responses from the running app: signup/login including a validation error; employee list, add, details, edit and delete; API search; profile-picture preview and successful/rejected upload; MongoDB user/employee records showing hashed passwords, owner IDs, and `profile_picture`; Postman requests; `/health`; a 401 redirect/logout; a two-user ownership check; and the 429 response. The D2L dropbox separately asks for backend and frontend ZIPs without `node_modules`, both repository links, screenshots, and the Docker Compose files. Use the exact D2L checklist when uploading.

## Sample marking accounts

For a fresh database, create these two disposable accounts through Signup, then create at least one employee under each account:

| Account | Username | Email | Password |
|---|---|---|---|
| A | `assignment_user_a` | `usera@example.com` | `AssignmentTest123!` |
| B | `assignment_user_b` | `userb@example.com` | `AssignmentTest123!` |

Use these only in the local assignment database. In Postman, copy each login response token into `tokenA` or `tokenB` and copy the employee IDs into `employeeAId` and `employeeBId`. Run the ownership checks using the other user's token. Run repeated login attempts last when capturing the 429 rate-limit response. Never include real personal information or database credentials in the project or screenshots.
