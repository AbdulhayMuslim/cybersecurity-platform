import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

const hash = (value) => createHash("sha256").update(value).digest("hex");

export async function authRateLimited(request, action, email, limit, windowSeconds) {
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const keys = [`${action}:ip:${address}`, `${action}:email:${email || "unknown"}`];
  const cutoff = new Date(Date.now() - windowSeconds * 1000);
  for (const value of keys) {
    const key = hash(value);
    const rows = await prisma.$queryRaw`
      INSERT INTO "auth_throttles" ("key", "window_start", "count") VALUES (${key}, NOW(), 1)
      ON CONFLICT ("key") DO UPDATE SET
        "window_start" = CASE WHEN "auth_throttles"."window_start" < ${cutoff} THEN NOW() ELSE "auth_throttles"."window_start" END,
        "count" = CASE WHEN "auth_throttles"."window_start" < ${cutoff} THEN 1 ELSE "auth_throttles"."count" + 1 END
      RETURNING "count"`;
    if (rows[0].count > limit) return true;
  }
  return false;
}
