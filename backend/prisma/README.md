# Dashboard database

This is one PostgreSQL database for student and admin dashboard data. The public website stays static. The schema covers accounts and roles, courses, lessons and steps, quizzes and attempts, student progress, achievement levels, and admin media metadata.

1. Create a PostgreSQL database named `cybersecurity_platform` and a user with permission to create tables in it.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to that database's connection URL. Keep the password private.
3. From the repository root, run `pnpm --filter ./backend db:generate` and `pnpm --filter ./backend db:migrate`.

The migration creates empty tables. Existing dashboard fixtures and browser storage are not imported or connected to the database yet. Backend authentication and API routes must be implemented before dashboard changes can be saved here.
