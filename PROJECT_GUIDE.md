# Cybersecurity Awareness Training Platform Project Guide

This document is the architecture source of truth for the repository. Update it when the workspace structure, stack, or ownership boundaries change.

## Repository architecture

The project is a single Git repository and pnpm workspace with two independently runnable Next.js applications. The frontend uses server rendering for dynamic learning routes; the public website routes remain statically rendered.

The root `pnpm dev` script starts the initialized local PostgreSQL instance and applies migrations before running both applications. It does not seed data. It stops both applications and the local PostgreSQL instance on exit, including Ctrl+C and terminal kill. A detached watchdog cleans up if the launcher is killed abruptly. The database stays under ignored `backend/.local/postgres/`.

```text
cybersecurity-platform/
├── .git/
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── sections/
│   │   │   ├── shared/
│   │   │   ├── student/
│   │   │   └── ui/
│   │   └── hooks/
│   └── package.json
└── backend/
    ├── src/
    │   ├── app/api/
    │   └── lib/
    ├── .env.example
    └── package.json
```

There must be no nested Git repositories. Dependencies, builds, environment files, logs, and generated output from both applications are ignored by the root `.gitignore`.

## Application responsibilities

### Frontend

`frontend/` owns all browser-facing interfaces:

- the completed public website
- authentication screens
- the student dashboard
- the future admin dashboard

Use Next.js App Router, JavaScript/JSX, Tailwind CSS v4, Lucide React for interface icons, and React Icons only for social-media brands.

`src/app/` owns route files and route layouts. Keep pages focused on route composition. Reusable presentation belongs in `src/components/`:

- `layout/`: headers, navigation, and application shells
- `sections/`: public page sections
- `shared/`: components reused across routes or experiences
- `student/`: student-dashboard-specific components
- `admin/`: admin-dashboard-specific components, created when admin UI work starts
- `ui/`: small reusable controls and visual primitives

Reusable React behavior belongs in `src/hooks/`. Add `features/`, `services/`, or other directories only when their first real implementation exists. Frontend components must access backend endpoints through a future service layer rather than calling API URLs throughout presentation code.

### Backend

`backend/` is an API-focused Next.js application. It owns:

- API route handlers
- authentication and authorization
- role enforcement for students and admins
- validation and business rules
- course, lesson, quiz, score, progress, and achievement operations
- PostgreSQL access through Prisma ORM

API routes belong in `backend/src/app/api/`. Shared server-only code belongs in `backend/src/lib/`. Database access must use environment variables and must never expose credentials to the frontend. Frontend components call the backend through `frontend/src/services/api.js`; backend session cookies and role checks protect dashboard operations.

Student signup and administrator creation send an email verification link. Accounts must verify their email before password sign-in or use of a session. Email changes remain pending until the new address is verified. The bootstrap super admin is trusted as a local provisioning exception.

The admin interface does not grant authority by itself. Every protected backend operation must verify the signed-in user and required role.

## Data ownership

One PostgreSQL database is the system of record for student and admin data: users, roles, learning content, quiz attempts, scores, progress, achievements, and admin media. Prisma schema and migrations live in `backend/prisma/`. The public website remains static. The frontend may use temporary fixture data while a feature is under development, but persistent state and permission checks belong to the backend.

The Prisma schema and migrations define the database structure. `backend/prisma/seed.mjs` loads the bundled dashboard catalog only when `db:seed` is invoked explicitly and never creates user accounts. Initial administrators can be provisioned only through the explicit `db:bootstrap-admin` command. Dashboard account, catalog, media, and learning state are read and written through authenticated backend routes. Browser storage is reserved for local interface preferences such as theme and sidebar state.

Uploaded video bytes are streamed to `backend/.local/media/` by default, or to `MEDIA_STORAGE_DIR` when configured. PostgreSQL stores their media records and URLs. Deployments must provide persistent storage at that directory so uploaded videos remain available across restarts.

## Frontend design conventions

- Preserve the existing public website design and AM Security brand colors: blue `#0091DE` and green `#6EB102`.
- Use Oxanium for display headings, Inter for interface and body text, and JetBrains Mono for technical content.
- Use Tailwind utility classes in JSX. Keep `frontend/src/app/globals.css` for Tailwind setup, brand tokens, fonts, keyframes, and minimal global defaults.
- Do not create CSS files in component or feature folders. `frontend/src/app/globals.css` is the only CSS file in the project. Express layout, spacing, colors, typography, responsive states, hover and focus states, animations, and third-party markup styling with Tailwind classes in the related JSX.
- Build repeated elements as prop-driven components.
- Use semantic HTML, accessible names, keyboard interaction, and visible focus feedback.
- Keep dashboard corners consistent in both student and admin views: `rounded-2xl` for cards, tables, and dialogs; `rounded-xl` for fields, standard buttons, navigation items, image frames, and icon tiles; `rounded-lg` for compact controls, nested thumbnails, and small labels; `rounded-full` only for avatars, pills, and progress tracks. Let images inherit clipping from their frame instead of rounding the image separately.
- Do not use CSS outlines or Tailwind ring utilities for interactive feedback; use accessible border, color, background, opacity, or shadow changes.
- Do not describe planned functionality as implemented.

## Development rules

- Use pnpm exclusively.
- Run workspace commands from the repository root.
- Use JavaScript and JSX unless a future migration to TypeScript is explicitly approved.
- Use the `@/*` alias within each application for imports from its own `src/` directory.
- Do not import frontend code into the backend or backend code into the frontend.
- Do not add dependencies until an implemented feature needs them.
- Keep secrets in ignored environment files. Commit only safe `.env.example` templates.
