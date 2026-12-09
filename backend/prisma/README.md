# Dashboard database

The backend owns one PostgreSQL database for the student and admin dashboards. The public website routes remain static.

## Setup

1. Start PostgreSQL and create one database and database user with permission to create tables.
2. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL` and `FRONTEND_ORIGIN`. For initial admin setup, set a strong `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` to deliver verification and password reset emails. `SMTP_FROM` must be an address your provider allows the account to send from. Restart `pnpm dev` after changing these settings. Secrets stay in the ignored `.env` file.
3. From the repository root run `pnpm --filter ./backend db:generate` and `pnpm --filter ./backend db:migrate`. Run `pnpm --filter ./backend db:seed` only when you explicitly want to load missing bundled catalog content.
4. To create the initial admin explicitly, run `pnpm --filter ./backend db:bootstrap-admin admin` while PostgreSQL is running. Use `super-admin` instead to create a super admin from the `SUPER_ADMIN_*` environment variables. This command creates an account only when invoked and rejects an email already in use.
5. Run `pnpm dev` from the root. It starts the local PostgreSQL instance when needed, then starts the frontend and backend. The frontend defaults to `http://localhost:3000` and its API service defaults to `http://localhost:3001`. Override `NEXT_PUBLIC_API_URL` in `frontend/.env.local` when needed.

`db:seed` is repeatable, but it restores missing bundled catalog records. It is not run by `pnpm dev`; ordinary restarts keep deleted and edited records as they are. It never creates accounts.

The development database initialized in this workspace is under ignored `backend/.local/postgres/`, on port 5433. `pnpm dev` starts it when needed and stops it, along with both apps, on Ctrl+C or when the terminal is killed. A detached watchdog handles abrupt launcher termination. This also stops the local database if it was already running when `pnpm dev` began. The local connection settings and generated admin credentials are in ignored `backend/.env`.

Student signup creates only student accounts. An admin account can create or suspend students, edit learning content and quizzes, and manage media. A student added by an admin needs a password set from the Students page before signing in. Password reset links are sent by SMTP when configured. In development without SMTP, the backend logs a reset link for testing.
