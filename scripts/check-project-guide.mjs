import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const violations = [];
const css = read("frontend/src/app/globals.css");
const allowedSelectors = new Set([
  ":root, .light", ".dark", "*", "html", "html:has(.student-dashboard-shell)",
  "html.page-scroll-locked", "html.page-scroll-locked::-webkit-scrollbar-track",
  "html.page-scroll-locked::-webkit-scrollbar-thumb", "html.dark.page-scroll-locked",
  "html.dark.page-scroll-locked::-webkit-scrollbar-thumb", "body", ".font-display",
  "button, a, input", ":is(a, button, select, summary, [role=\"button\"], input[type=\"button\"], input[type=\"submit\"], input[type=\"reset\"]):focus",
  "::selection", "*, *::before, *::after", "from", "to", "0%, 100%", "50%",
]);

// Reject new selectors in globals.css. Keep this list restricted to document defaults.
const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
const selectors = [...stripped.matchAll(/(?:^|\})\s*([^{}]+)\s*\{/gm)]
  .map((match) => match[1].trim())
  .filter((selector) => !selector.startsWith("@"));
for (const selector of selectors) {
  if (!allowedSelectors.has(selector)) violations.push(`globals.css: unexpected selector ${selector}`);
}
for (const required of ["@import \"tailwindcss\"", "@theme inline", "@media (prefers-reduced-motion: reduce)"]) {
  if (!css.includes(required)) violations.push(`globals.css: missing ${required}`);
}

const ignored = new Set(["node_modules", ".next", ".git", ".agents", ".codex", "out", "build", "dist"]);
function walk(directory) {
  for (const entry of readdirSync(new URL(directory, root), { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory()) { walk(`${path}/`); continue; }
    if (/\.(ts|tsx)$/.test(path) && (path.startsWith("frontend/src/") || path.startsWith("backend/src/"))) violations.push(`${path}: guide requires JavaScript/JSX`);
    if (/\.css$/.test(path) && path !== "frontend/src/app/globals.css") violations.push(`${path}: component CSS files are prohibited`);
  }
}
walk("");

if (violations.length) {
  console.error("Project guide check failed:\n" + violations.map((item) => `- ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("Project guide checks passed.");
}
