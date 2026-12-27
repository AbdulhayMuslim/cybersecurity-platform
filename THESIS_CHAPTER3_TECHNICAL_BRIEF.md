# Chapter 3 technical brief: System user manual and UML diagrams

Code snapshot: 27 December 2026. Paths below describe implemented App Router pages and API handlers. Dynamic route parameters are course, lesson, and quiz **slugs** in the student UI; database primary keys are UUIDs. The email verification link is an API redirect, not a separate frontend page.

## 1. Workspace & Tech Stack Summary

- **Root:** one Git repository and pnpm workspace (`pnpm@12.4.2`), with `package.json`, `pnpm-workspace.yaml`, lockfile, `scripts/`, `frontend/`, and `backend/`. Root `pnpm dev` starts local PostgreSQL, applies migrations, and runs both apps; seeding and super-admin bootstrap are separate commands.
- **Frontend (`frontend/`, port 3000):** Next.js **16.4.6** App Router, React/React DOM **19.3.1**, JavaScript/JSX, Tailwind CSS **4.3.5**, Lucide React, React Icons, Tiptap rich-text editing, ApexCharts, Sonner. `src/app` holds routes/layouts; `src/components` holds public, student, admin, shared, and UI components; `src/data` and `src/hooks` hold client state; `src/services/api.js` is the backend client. `public/` holds static assets. Public pages are static; dynamic learning pages use server rendering per the project guide.
- **Backend (`backend/`, port 3001):** separate Next.js **16.4.6** API application; `src/app/api` has route handlers, `src/lib` has server logic, `prisma/schema.prisma` and migrations define persistence. PostgreSQL uses Prisma ORM/**@prisma/client 5.22.0**. Local database and uploaded video files are under ignored `backend/.local/` by default.
- **Authentication:** custom email/password flow, Node `scrypt` password hashing, random opaque session token in an HttpOnly cookie; only its SHA-256 hash is stored in PostgreSQL. Nodemailer sends verification and reset links. Roles are `STUDENT`, `ADMIN`, `SUPER_ADMIN`; account status is `ACTIVE` or `SUSPENDED`. Google identity fields exist in the schema, but no Google sign-in API/UI is implemented.
- **Theme/design:** light/dark toggle, stored as a browser interface preference; AM Security blue `#0091DE` and green `#6EB102`; Oxanium, Inter, and JetBrains Mono. `frontend/src/app/globals.css` is the sole CSS file.

## 2. All Frontend Routes & Page Titles

### Public / Unauthenticated

| Path | Visible title | Main UI and action |
|---|---|---|
| `/` | **Your strongest firewall is you.** | Header/navigation, hero, network, password, phishing, training, and contact sections; browse awareness content and enter signup/login. |

### Authentication

| Path | Visible title | Main UI and action |
|---|---|---|
| `/signup` | **Create your account** | Full name, email, password and confirmation; create a student account; verification reminder/dialog. |
| `/login` | **SIGN IN TO CONTINUE** | Email/password, show/hide password, sign in, forgot-password and signup links, theme switch. |
| `/forgot-password` | **Reset password** | Email form to request a reset link. |
| `/reset-password` | **Choose a new password** | New password/confirmation form; submits the token carried in the reset link. |

There is **no `/verify-email` page**. `GET /api/profile/verification` consumes the emailed link and redirects to `/login?verification=...` for first verification, or the appropriate profile page for a later email change.

### Student (`STUDENT`)

| Path | Visible title | Main UI and action |
|---|---|---|
| `/dashboard` | **Welcome back, {first name}** | Overview cards, current course, recent activity; jump into lessons/progress. |
| `/dashboard/courses` | **Courses** | Published course cards, completion bars, pagination; open a course section in the lesson library. |
| `/dashboard/lessons` | **My courses** | Search, course filter, course progress, lesson cards and locked states; start/review an unlocked lesson. |
| `/dashboard/lessons/[courseId]/[lessonId]` | Lesson title in learning experience; **This lesson is locked** when gated | Step rail, rich lesson content, next/back/close controls and exit dialog; record steps in order and proceed to quiz. |
| `/dashboard/lessons/[courseId]/[lessonId]/quiz` | No rendered heading | Compatibility redirect to the first quiz's `/quiz/[quizId]` path; no standalone quiz screen. |
| `/dashboard/lessons/[courseId]/[lessonId]/quiz/[quizId]` | Quiz title; result **Great work 🎉 You passed!** or **Keep practicing 💪** | Question/answer controls, quiz progress, submit, score/result, retry or next lesson; locked state says **Finish the lesson first**. |
| `/dashboard/progress` | **Your progress** | Summary metrics, course completion radar, learning snapshot, recent quiz scores. |
| `/dashboard/achievements` | No rendered heading | Redirects to `/dashboard/courses`; there is currently no standalone achievements screen. |
| `/dashboard/profile` | **Your profile** | Avatar, name/email editor, verification status, learning snapshot, account security, account deletion dialog. |
| `/dashboard/settings` | Settings/account access | Change-password and reset-password cards with dialogs; theme control in shell. |

### Admin / Super Admin (`ADMIN`, `SUPER_ADMIN`)

| Path | Visible title | Main UI and action |
|---|---|---|
| `/admin` | **Welcome back, {first name}** | Counts for courses, lessons, students; course completion and activity statistics; navigate to management pages. |
| `/admin/courses` | **Courses** | Search/filter, cards, pagination; add, inspect, edit, publish/draft, reorder-related fields, or delete courses (only after their lessons are moved or deleted). |
| `/admin/content` | **Lessons** | Search/filter, lesson cards; add, inspect, edit, publish/draft, or delete lessons; lesson editor contains **Lesson** and **Questions** tabs, steps and quiz questions. |
| `/admin/students` | **Students** | Search/table, status toggle, add/edit/delete, password reset; student overview modal with progress/quiz history. |
| `/admin/admins` | **Admins** | Super-admin-only table and add/edit/delete/status/password actions for `ADMIN` accounts. |
| `/admin/media` | **Media library** | Upload, search/filter, preview, select, and delete image/video/audio/PDF media. |
| `/admin/profile` | **Profile** | Avatar/profile editing, catalog snapshot, role and verification status. |
| `/admin/settings` | Settings/account access | Change-password and reset-password dialogs. |

## 3. Role-Based Access Control (RBAC) & Auth Rules

| Principal | Navigation and frontend routes | Server-authorized actions |
|---|---|---|
| Guest | Public home and auth pages; dashboard layouts redirect to login. | Signup, login, reset request/use, resend verification, health check, verification-link GET. |
| `STUDENT` | Student shell: Overview, Courses, Lessons, Progress, Settings, Profile. | Read published catalog/progress; record ordered steps and quiz attempts; edit own profile/password, request email verification/reset, delete own account. No admin API access. |
| `ADMIN` | Admin shell: Overview, Courses, Lessons, Students, Media library, Settings, Profile. `/admin/admins` is omitted and redirected/forbidden. | Manage catalog, quizzes, media and student records; see statistics and student progress; change student passwords after the handler's authorization checks. Cannot manage admins. |
| `SUPER_ADMIN` | Same admin shell plus **Admins**. | All `ADMIN` permissions plus create/edit/delete/suspend/reset `ADMIN` accounts. The UI offers no role promotion control for arbitrary users; admin creation is a separate protected action. |

`useDashboardAuth` checks `/api/auth/me` for frontend routing, while every protected handler calls `requireUser`. `requireUser("ADMIN")` accepts `ADMIN` and `SUPER_ADMIN`; `requireUser("SUPER_ADMIN")` accepts only that role. A usable session requires an active account with verified email. The `am_security_session` cookie is HttpOnly, SameSite=Lax, Secure in production, path `/`, seven-day maximum age; server lookup checks hashed token and expiry. Logout removes the session/cookie. Mutating API handlers check request origin.

Signup creates a `STUDENT` and emails a one-hour, single-use verification link. The verification handler checks the hashed token, expiry, usage and address; pending email changes take effect only after verification. An unverified login is rejected and can trigger a resend. Password reset requests generate one-hour, single-use links without disclosing whether an account exists; reset hashes the new password, marks the link used, and deletes existing sessions. Login is rate limited to 10 attempts per 15 minutes; verification requests have IP/email throttles. Suspended users cannot log in.

## 4. Core Business Rules & User Flows

### 4.1 New user onboarding

1. Guest opens `/signup`, enters name, valid email, and password. Server allows **8–128 characters**; the UI also gives strength guidance (uppercase, lowercase, and numbers). It creates a student/profile only if mail is configured and the verification message can be sent.
2. User follows the one-hour email link (`GET /api/profile/verification?token=...`), which marks the address verified and redirects to login.
3. User signs in at `/login`; server verifies the `scrypt` hash, active status, and email verification, then sets the seven-day session cookie.
4. Frontend routes `STUDENT` to `/dashboard`; admins go to `/admin`.

### 4.2 Learning

1. Student views published courses at `/dashboard/courses`, then finds lessons at `/dashboard/lessons`. Draft courses, lessons, and quizzes are excluded from the student catalog.
2. Within a course, later lessons require earlier published lessons completed. A lesson without published quizzes is complete after its final step; a lesson with quizzes requires a pass on **every** published quiz.
3. Opening/advancing a step calls `POST /api/student/steps`; server records a `LessonStepVisit` and prevents skipping indexes. The final index marks `stepsCompletedAt`, enabling quizzes.
4. Student answers every question. `POST /api/student/attempts` reloads the published quiz and correct options from the database, computes `round(correct / questionCount × 100)`, and compares it with `passingScore` (**default 80%; configurable 0–100%**). It saves every attempt, including failures, and returns score, pass flag, and correct count.
5. A failure shows a retry action; the server has **no per-user quiz attempt limit**. The three-iteration loop in the handler is an internal transaction-conflict retry, not a student retry limit. A pass records the best passed score for display, unlocks next work when all lesson quizzes pass, and marks lesson completion.

### 4.3 Progress and achievements

- Course completion = `round(completed published lessons / published lessons × 100)`; zero-lesson courses show 0%. Overall path uses the same ratio across all published lessons. Level progress averages its linked courses' percentages. Completed/started course counts and recent quiz results drive overview/progress charts.
- On a quiz's **first pass**, the student profile gains that lesson's XP (**50 by default**); further passes do not award XP again. `QuizAttempt` stores score, pass, answers, and date. The backend creates an `AchievementAward` when **every linked course has at least one published lesson and all its published lessons have completed progress**. `AchievementLevel` links courses through `LevelCourse`; user awards link through `AchievementAward`. The `/dashboard/achievements` route currently redirects, so do not describe an awards gallery as implemented.
- `StudentProfile` also stores streak, best streak, and weekly goal (**5** default). The inspected learning handlers do not calculate streaks or enforce the weekly goal.

### 4.4 Admin content, people, and media

1. Admin uses `/admin/courses` to create/edit a course (title, description, image, publication status and ordering), then `/admin/content` to create/edit lessons assigned to it.
2. Lesson editor's **Lesson** tab manages metadata and ordered rich-text steps; **Questions** tab manages quiz publication, passing score, multiple-choice or true/false questions, choices, and correct answer. Server validation permits at most **100 steps**, **30 quizzes per lesson**, **100 questions per quiz**, and **2–10 options per question**; at least one question is required for a saved quiz.
3. Content remains `DRAFT` until published. Student APIs include published records only. Admin record routes provide create/list/update/delete; lesson quizzes use a separate replacement endpoint.
4. `/admin/media` accepts images, videos, audio, and PDFs in the library. Image MIME types in the picker: JPEG, PNG, WebP, GIF; videos: MP4, WebM, Ogg, QuickTime. The video upload handler checks matching MIME/extension (`.mp4`, `.webm`, `.ogv`/`.ogg`, `.mov`) and streams bytes to local/persistent storage. Limits: **images 2 MiB**, **videos 500 MiB**, **audio/PDF 8 MiB**. Non-video assets use database data URLs; the frontend optimizes typical images to JPEG unless preserving the original. Media can be previewed, selected, and deleted.
5. `/admin/students` supports student create/edit/status/password/delete and a progress overview. Only `SUPER_ADMIN` sees `/admin/admins` and can manage `ADMIN` accounts. New accounts receive verification email; changing email leaves it pending until verified. Neither admin page exposes direct arbitrary role conversion.

## 5. Database Schema Summary (Prisma Models)

Field names below are identifiers only. `@id` and `@unique` are listed explicitly; FK links and composite keys are shown in the relationship column. All listed model relationships use cascade delete except `MediaAsset.uploadedBy`, which uses SetNull.

| Model | Key fields (names only) | PK / unique | Relationships |
|---|---|---|---|
| `User` | id, email, name, passwordHash, googleSub, role, status, avatarUrl, emailVerifiedAt, pendingEmail, lastActiveAt, createdAt, updatedAt | PK id; unique email, googleSub | 1:1 optional `StudentProfile`; 1:N `LessonProgress`, `LessonStepVisit`, `QuizAttempt`, `AchievementAward`, `MediaAsset`, `Session`, `PasswordReset`, `EmailVerification`. |
| `StudentProfile` | userId, xp, streak, bestStreak, weeklyGoal | PK/FK userId | N:1 `User` (one profile per user). |
| `Course` | id, slug, title, shortTitle, description, imageUrl, icon, color, status, sortOrder, createdAt, updatedAt | PK id; unique slug | 1:N `Lesson`, `LevelCourse`; M:N `AchievementLevel` via `LevelCourse`. |
| `Lesson` | id, courseId, slug, title, description, imageUrl, xp, status, sortOrder, createdAt, updatedAt | PK id; unique (courseId, slug) | N:1 `Course`; 1:N `LessonStep`, `Quiz`, `LessonProgress`, `LessonStepVisit`. |
| `LessonStep` | id, lessonId, title, body, sortOrder | PK id; unique (lessonId, sortOrder) | N:1 `Lesson`. Step visits refer to lesson plus numeric index, **not** to `LessonStep.id`. |
| `Quiz` | id, lessonId, slug, title, passingScore, status, sortOrder | PK id; unique (lessonId, slug) | N:1 `Lesson`; 1:N `QuizQuestion`, `QuizAttempt`. |
| `QuizQuestion` | id, quizId, type, prompt, explanation, sortOrder | PK id; unique (quizId, sortOrder) | N:1 `Quiz`; 1:N `QuizOption`. |
| `QuizOption` | id, questionId, text, isCorrect, sortOrder | PK id; unique (questionId, sortOrder) | N:1 `QuizQuestion`. |
| `LessonProgress` | userId, lessonId, stepsCompletedAt, completedAt, updatedAt | Composite PK (userId, lessonId) | N:1 `User`; N:1 `Lesson`; join of users and lessons with completion state. |
| `LessonStepVisit` | userId, lessonId, stepIndex, visitedAt | Composite PK (userId, lessonId, stepIndex) | N:1 `User`; N:1 `Lesson`. |
| `QuizAttempt` | id, userId, quizId, score, passed, answers, submittedAt | PK id | N:1 `User`; N:1 `Quiz`. |
| `AchievementLevel` | id, slug, title, description, icon, sortOrder | PK id; unique slug | 1:N `LevelCourse`, `AchievementAward`; M:N `Course` and `User` via join models. |
| `LevelCourse` | levelId, courseId, sortOrder | Composite PK (levelId, courseId) | N:1 `AchievementLevel`; N:1 `Course`. |
| `AchievementAward` | userId, levelId, awardedAt | Composite PK (userId, levelId) | N:1 `User`; N:1 `AchievementLevel`. |
| `MediaAsset` | id, name, url, type, size, uploadedById, createdAt | PK id | N:1 optional `User` uploader. |
| `Session` | id, tokenHash, userId, expiresAt, createdAt | PK id; unique tokenHash | N:1 `User`. |
| `PasswordReset` | id, tokenHash, userId, expiresAt, usedAt | PK id; unique tokenHash | N:1 `User`. |
| `EmailVerification` | id, tokenHash, userId, email, expiresAt, usedAt | PK id; unique tokenHash | N:1 `User`. |
| `AuthThrottle` | key, windowStart, count | PK key | No foreign-key relationship. |

Enums: `Role` (`STUDENT`, `ADMIN`, `SUPER_ADMIN`), `AccountStatus` (`ACTIVE`, `SUSPENDED`), `ContentStatus` (`DRAFT`, `PUBLISHED`), `MediaType` (`IMAGE`, `VIDEO`, `AUDIO`, `FILE`).

## 6. Key Backend API Routes

All paths are under the backend origin (normally port 3001). `ADMIN+` means admin or super admin. `Signed in` means any active, verified session. Standard handlers also expose CORS `OPTIONS` where needed.

| Domain | Method and path | Requirement | Purpose |
|---|---|---|---|
| Auth | `POST /api/auth/signup` | Guest | Create student and send verification. |
| Auth | `POST /api/auth/login` | Guest | Validate credentials/verification and create session. |
| Auth | `POST /api/auth/logout` | Session cookie if present | Revoke session and clear cookie. |
| Auth | `GET /api/auth/me` | Signed in | Return current public user. |
| Auth | `POST /api/auth/password` | Signed in | Change own password. |
| Auth | `POST /api/auth/request-reset` | Guest | Email a one-hour reset link. |
| Auth | `POST /api/auth/reset` | Reset link | Set new password, consume link, revoke sessions. |
| Auth | `POST /api/auth/resend-verification` | Email address | Resend verification subject to throttling. |
| Auth/profile | `GET, PUT /api/profile` | Signed in | Read or edit own profile; email changes remain pending. |
| Auth/profile | `DELETE /api/profile` | STUDENT | Delete own account after password check. |
| Auth/profile | `POST /api/profile/verification` | Signed in | Request verification of pending email. |
| Auth/profile | `GET /api/profile/verification` | Email link | Consume token and redirect to frontend. |
| Courses/lessons | `GET /api/student/catalog` | Signed in | Return published catalog/levels; no correct answers. |
| Courses/lessons | `GET /api/student/catalog/version` | STUDENT | Return catalog version for refresh. |
| Learning | `POST /api/student/steps` | STUDENT | Record ordered lesson-step visit/completion. |
| Quizzes | `POST /api/student/attempts` | STUDENT | Score on server, save attempt, XP/progress/awards. |
| Progress | `GET /api/student/progress` | STUDENT | Return saved lesson completion and quiz history. |
| Admin | `GET /api/admin/stats` | ADMIN+ | Student/activity/quiz/completion aggregates. |
| Admin | `GET, POST /api/admin/records/[kind]` | ADMIN+; `admins` SUPER_ADMIN | List/create courses, lessons, students, or admins; `quizzes` supports listing only. |
| Admin | `PUT, DELETE /api/admin/records/[kind]/[id]` | ADMIN+; `admins` SUPER_ADMIN | Update/delete record. |
| Admin | `PUT /api/admin/lessons/[id]/quizzes` | ADMIN+ | Replace a lesson's quiz/question/option set. |
| Admin | `GET /api/admin/students/[id]/progress` | ADMIN+ | Inspect student attempts and progress. |
| Admin | `PUT /api/admin/students/[id]/password` | ADMIN+ | Reset a student password. |
| Admin | `PUT /api/admin/admins/[id]/password` | SUPER_ADMIN | Reset an admin password. |
| Media | `GET, POST, DELETE /api/admin/media` | ADMIN+ | List/add/delete media records. |
| Media | `POST /api/admin/media/upload` | ADMIN+ | Stream validated video upload. |
| Media | `GET /api/media/[id]` | Signed in | Serve stored video with range support. |
| Utility | `GET /api/health` | Public | Health response. |

## 7. Recommended Screenshot Checklist

Capture with a seeded catalog and test accounts; use a course/lesson/quiz slug that actually exists in that environment. Keep personal addresses, reset links, and other private data out of screenshots. The verification and first-quiz redirect are flows, so capture their destination states rather than blank redirect pages.

| # | Suggested filename | Route | Role | State to capture |
|---:|---|---|---|---|
| 1 | `01-public-home.png` | `/` | Guest | Hero and main navigation. |
| 2 | `02-signup.png` | `/signup` | Guest | Empty create-account form. |
| 3 | `03-check-email.png` | `/signup` | Guest | Post-signup verification dialog. |
| 4 | `04-login.png` | `/login` | Guest | Sign-in form; optionally verification-success message after link. |
| 5 | `05-forgot-password.png` | `/forgot-password` | Guest | Reset request form. |
| 6 | `06-reset-password.png` | `/reset-password?token=...` | Guest | New-password form with a disposable test link; redact URL. |
| 7 | `07-student-overview.png` | `/dashboard` | STUDENT | Overview metrics and current course. |
| 8 | `08-student-courses.png` | `/dashboard/courses` | STUDENT | Course cards with varied progress. |
| 9 | `09-lesson-library.png` | `/dashboard/lessons` | STUDENT | Search/filter plus unlocked and locked lesson cards. |
| 10 | `10-lesson-step.png` | `/dashboard/lessons/[courseId]/[lessonId]` | STUDENT | Rich-text step, rail and navigation. |
| 11 | `11-lesson-exit-dialog.png` | Same lesson route | STUDENT | Close/exit confirmation dialog. |
| 12 | `12-quiz-question.png` | `/dashboard/lessons/[courseId]/[lessonId]/quiz/[quizId]` | STUDENT | Question and answer controls. |
| 13 | `13-quiz-fail.png` | Same quiz route | STUDENT | Failed result and retry action. |
| 14 | `14-quiz-pass.png` | Same quiz route | STUDENT | Passed result, score and next action. |
| 15 | `15-student-progress.png` | `/dashboard/progress` | STUDENT | Charts and recent quiz scores. |
| 16 | `16-student-profile.png` | `/dashboard/profile` | STUDENT | Profile, learning snapshot and security. |
| 17 | `17-student-settings.png` | `/dashboard/settings` | STUDENT | Password action cards or change dialog. |
| 18 | `18-admin-overview.png` | `/admin` | ADMIN | Summary and course completion. |
| 19 | `19-admin-courses.png` | `/admin/courses` | ADMIN | Course list and add action. |
| 20 | `20-course-editor.png` | `/admin/courses` | ADMIN | New/edit course modal. |
| 21 | `21-admin-lessons.png` | `/admin/content` | ADMIN | Lesson list and add action. |
| 22 | `22-lesson-editor.png` | `/admin/content` | ADMIN | Lesson editor, **Lesson** tab, step controls/rich text. |
| 23 | `23-quiz-editor.png` | `/admin/content` | ADMIN | Same editor, **Questions** tab, passing score and correct answer. |
| 24 | `24-media-library.png` | `/admin/media` | ADMIN | Media grid, filter/search, upload button. |
| 25 | `25-media-preview.png` | `/admin/media` | ADMIN | Preview modal for a test asset. |
| 26 | `26-students.png` | `/admin/students` | ADMIN | Table, status and actions. |
| 27 | `27-student-overview-modal.png` | `/admin/students` | ADMIN | Student overview/progress modal. |
| 28 | `28-admin-profile.png` | `/admin/profile` | ADMIN | Profile and catalog snapshot. |
| 29 | `29-admin-settings.png` | `/admin/settings` | ADMIN | Password action cards/dialog. |
| 30 | `30-super-admin-admins.png` | `/admin/admins` | SUPER_ADMIN | Admin table and Add admin action. |
| 31 | `31-add-admin.png` | `/admin/admins` | SUPER_ADMIN | New administrator modal. |

For UML, the schema table supports a **class diagram/ERD**; sections 3–4 support a **use-case diagram** (four actors), an **activity diagram** for onboarding and learning, and a **sequence diagram** for quiz submission (`Student → Frontend → API → Prisma/PostgreSQL → API → Frontend`).
