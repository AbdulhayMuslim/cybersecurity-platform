# Dashboard database

The backend owns one PostgreSQL database for the student and admin dashboards. The public website routes remain static.

## Setup

1. Start PostgreSQL and create one database and database user with permission to create tables.
2. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL`, `FRONTEND_ORIGIN`, and a strong `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Set SMTP variables to deliver password reset mail. Secrets stay in the ignored `.env` file.
3. From the repository root run `pnpm --filter ./backend db:generate`, `pnpm --filter ./backend db:migrate`, and `pnpm --filter ./backend db:seed`.
4. Run `pnpm dev` from the root. It starts the local PostgreSQL instance when needed, then starts the frontend and backend. The frontend defaults to `http://localhost:3000` and its API service defaults to `http://localhost:3001`. Override `NEXT_PUBLIC_API_URL` in `frontend/.env.local` when needed.

`db:seed` is repeatable. It creates the bundled catalog only where missing, and creates the administrator only when its email does not already exist. Admin edits are not overwritten by a later seed.

The development database initialized in this workspace is under ignored `backend/.local/postgres/`, on port 5433. `pnpm dev` starts it when needed and stops it, along with both apps, on Ctrl+C or when the terminal is killed. A detached watchdog handles abrupt launcher termination. This also stops the local database if it was already running when `pnpm dev` began. The local connection settings and generated admin credentials are in ignored `backend/.env`.

Student signup creates only student accounts. The seeded admin account can create or suspend students, edit learning content and quizzes, and manage media. A student added by an admin needs a password set from the Students page before signing in. Password reset links are sent by SMTP when configured. In development without SMTP, the backend logs a reset link for testing.

Google sign-in is implemented through the backend. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `BACKEND_ORIGIN`, then register `${BACKEND_ORIGIN}/api/auth/google/callback` as the authorized Google redirect URI. Existing password accounts are not silently linked to Google identities.
