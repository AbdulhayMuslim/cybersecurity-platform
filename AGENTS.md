# Repository instructions

Read `PROJECT_GUIDE.md` before making changes. It is the source of truth for architecture, ownership, design, and development rules. Apply every relevant rule to every edit, including edits made by coding agents. Before finishing, review the diff against the whole guide and run `pnpm lint` from the repository root. Do not call a task complete while a guide violation remains; report any rule that cannot be verified automatically.

In particular, keep `frontend/src/app/globals.css` limited to Tailwind setup, brand and theme tokens, fonts, keyframes, and minimal document defaults. It is the only CSS file allowed. Put all component and third-party markup styling in the related JSX with Tailwind utilities. Do not create CSS files in component or feature folders.
