# Cybersecurity Awareness Training Platform

This repository is a pnpm workspace containing two separate Next.js applications:

- `frontend/`: public website, student dashboard, and future admin dashboard
- `backend/`: API, business rules, authentication boundary, and MySQL access

## Getting started

Install all workspace dependencies from the repository root:

```bash
pnpm install
```

Create the backend environment file:

```bash
cp backend/.env.example backend/.env.local
```

Run both applications:

```bash
pnpm dev
```

The frontend runs on `http://localhost:3000` and the backend on `http://localhost:3001`. The backend health endpoint is `GET /api/health`.

## Workspace commands

```bash
pnpm dev:frontend
pnpm dev:backend
pnpm build
pnpm lint
```

See `PROJECT_GUIDE.md` for architecture, ownership boundaries, and development conventions.
