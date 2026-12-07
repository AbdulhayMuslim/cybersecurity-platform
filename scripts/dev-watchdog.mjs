import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const [parentPidText, appsPidText, dataDir] = process.argv.slice(2);
const parentPid = Number(parentPidText);
const appsPid = Number(appsPidText);
if (!Number.isInteger(parentPid) || !Number.isInteger(appsPid) || !dataDir) process.exit(1);

function parentAlive() {
  const statPath = `/proc/${parentPid}/stat`;
  if (existsSync(statPath)) {
    try { return readFileSync(statPath, "utf8").split(") ")[1]?.[0] !== "Z"; }
    catch { return false; }
  }
  try { process.kill(parentPid, 0); return true; }
  catch { return false; }
}

const timer = setInterval(() => {
  if (parentAlive()) return;
  clearInterval(timer);
  try { process.kill(-appsPid, "SIGTERM"); } catch {}
  setTimeout(() => {
    try { process.kill(-appsPid, "SIGKILL"); } catch {}
  }, 3000);
  spawnSync("pg_ctl", ["-D", dataDir, "stop", "-m", "fast"], { stdio: "ignore" });
}, 500);
