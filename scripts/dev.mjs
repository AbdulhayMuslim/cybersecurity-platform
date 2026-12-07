import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { connect } from "node:net";

const root = process.cwd();
const dataDir = path.join(root, "backend/.local/postgres");
const logFile = path.join(dataDir, "server.log");

function portInUse(port, host) {
  return new Promise((resolve) => {
    const socket = connect({ port, host });
    socket.setTimeout(300);
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("error", () => { socket.destroy(); resolve(false); });
    socket.once("timeout", () => { socket.destroy(); resolve(false); });
  });
}

for (const [port, app] of [[3000, "frontend"], [3001, "backend"]]) {
  const busy = (await Promise.all([portInUse(port, "127.0.0.1"), portInUse(port, "::1")])).some(Boolean);
  if (busy) {
    console.error(`Port ${port} is already in use. Stop the existing ${app} server before running pnpm dev.`);
    process.exit(1);
  }
}

if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
  console.error("Local PostgreSQL is not initialized. See backend/prisma/README.md for setup.");
  process.exit(1);
}

const status = spawnSync("pg_ctl", ["-D", dataDir, "status"], { stdio: "ignore" });
if (status.error) {
  console.error(`Could not run pg_ctl: ${status.error.message}`);
  process.exit(1);
}
if (status.status !== 0) {
  const start = spawnSync("pg_ctl", ["-D", dataDir, "-o", "-h 127.0.0.1 -k /tmp -p 5433", "-l", logFile, "start"], { stdio: "inherit" });
  if (start.status !== 0) {
    console.error("PostgreSQL could not start. Check backend/.local/postgres/server.log.");
    process.exit(start.status || 1);
  }
  console.log("Local PostgreSQL started on port 5433.");
} else {
  console.log("Local PostgreSQL is already running.");
}

let databaseStopped = false;
function stopDatabase() {
  if (databaseStopped) return;
  databaseStopped = true;
  const stop = spawnSync("pg_ctl", ["-D", dataDir, "stop", "-m", "fast"], { stdio: "inherit" });
  if (stop.status !== 0) console.error("Could not stop local PostgreSQL. Check backend/.local/postgres/server.log.");
}

for (const [label, args] of [["Prisma client", ["--filter", "./backend", "db:generate"]], ["Database migrations", ["--filter", "./backend", "db:migrate"]], ["Dashboard seed", ["--filter", "./backend", "db:seed"]]]) {
  const run = spawnSync("pnpm", args, { cwd: root, stdio: "inherit" });
  if (run.status !== 0) {
    console.error(`${label} failed.`);
    stopDatabase();
    process.exit(run.status || 1);
  }
}

const apps = spawn("pnpm", ["--parallel", "--filter", "./frontend", "--filter", "./backend", "dev"], { cwd: root, stdio: "inherit", detached: true });
if (apps.pid) {
  const watchdog = spawn(process.execPath, [path.join(root, "scripts/dev-watchdog.mjs"), String(process.pid), String(apps.pid), dataDir], { detached: true, stdio: "ignore" });
  watchdog.unref();
}
let shuttingDown = false;
let exitCode = 0;
let forceTimer;
function stopApps(signal = "SIGTERM") {
  if (!apps.pid) return;
  try { process.kill(-apps.pid, signal); } catch (error) { if (error.code !== "ESRCH") console.error(error); }
}
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  exitCode = signal === "SIGINT" ? 130 : signal === "SIGHUP" ? 129 : 143;
  stopApps("SIGTERM");
  forceTimer = setTimeout(() => stopApps("SIGKILL"), 5000);
  forceTimer.unref();
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => shutdown(signal));
apps.on("error", (error) => {
  console.error(`Could not start the apps: ${error.message}`);
  exitCode = 1;
  stopDatabase();
  process.exit(exitCode);
});
apps.on("exit", (code, signal) => {
  clearTimeout(forceTimer);
  stopApps("SIGTERM");
  stopDatabase();
  process.exit(shuttingDown ? exitCode : code ?? (signal ? 1 : 0));
});
process.on("exit", stopDatabase);
