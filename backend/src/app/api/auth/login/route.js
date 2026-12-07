import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  const data = await body(request);
  if (typeof data?.email !== "string" || typeof data?.password !== "string") return response({ error: "Enter your email and password." }, 400, request);
  try {
    const user = await prisma.user.findUnique({ where: { email: data.email.trim().toLowerCase() } });
    if (!user || !verifyPassword(data.password, user.passwordHash) || user.status !== "ACTIVE") return response({ error: "Invalid email or password." }, 401, request);
    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    return createSession(user, request);
  } catch (error) { return failure(error, request); }
}
