import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser, tokenHash } from "@/lib/auth";
import { sendEmailVerification } from "@/lib/emailVerification";
import { checkOrigin, failure, options, response } from "@/lib/http";
import { assertMailConfigured, MailConfigurationError, MailDeliveryError } from "@/lib/mail";
import { authRateLimited } from "@/lib/authThrottle";

export const OPTIONS = options;

export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request);
    if (auth.error) return auth.error;
    assertMailConfigured();
    const email = auth.user.pendingEmail || auth.user.email;
    if (await authRateLimited(request, "verification", email.toLowerCase(), { ip: 30, email: 5 }, 3600)) return response({ error: "Too many verification requests. Try again later." }, 429, request);
    await sendEmailVerification(auth.user.id, email);
    return response({ sent: true }, 200, request);
  } catch (error) {
    if (error instanceof MailConfigurationError) return response({ error: error.message }, 503, request);
    if (error instanceof MailDeliveryError) return response({ error: error.message }, 502, request);
    return failure(error, request);
  }
}

export async function GET(request) {
  const target = new URL(request.url);
  const token = target.searchParams.get("token");
  const go = (status, role = "STUDENT", wasUnverified = false) => NextResponse.redirect(new URL(`${wasUnverified ? "/login" : role === "ADMIN" || role === "SUPER_ADMIN" ? "/admin/profile" : "/dashboard/profile"}?verification=${status}`, process.env.FRONTEND_ORIGIN));
  if (!token) return go("invalid");
  try {
    const record = await prisma.emailVerification.findUnique({ where: { tokenHash: tokenHash(token) }, include: { user: true } });
    if (!record || record.usedAt || record.expiresAt <= new Date()) return go("invalid", record?.user.role);
    if (record.email !== (record.user.pendingEmail || record.user.email)) return go("invalid", record.user.role);
    if (record.email !== record.user.email && await prisma.user.findFirst({ where: { email: record.email, id: { not: record.userId } } })) return go("taken", record.user.role);
    const consumed = await prisma.$transaction(async (tx) => {
      const used = await tx.emailVerification.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (!used.count) return false;
      await tx.user.update({ where: { id: record.userId }, data: { email: record.email, pendingEmail: null, emailVerifiedAt: new Date() } });
      await tx.emailVerification.deleteMany({ where: { userId: record.userId, id: { not: record.id } } });
      return true;
    });
    return go(consumed ? "verified" : "invalid", record.user.role, !record.user.emailVerifiedAt);
  } catch { return go("invalid"); }
}
