import { prisma } from "@/lib/db";
import { hashPassword, tokenHash, validPassword } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const data = await body(request);
    if (typeof data?.token !== "string" || !validPassword(data.password)) return response({ error: "Invalid reset request." }, 400, request);
    const reset = await prisma.passwordReset.findUnique({ where: { tokenHash: tokenHash(data.token) } });
    if (!reset || reset.usedAt || reset.expiresAt < new Date()) return response({ error: "This reset link has expired." }, 400, request);
    await prisma.$transaction([
      prisma.user.update({ where: { id: reset.userId }, data: { passwordHash: hashPassword(data.password) } }),
      prisma.passwordReset.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
      prisma.session.deleteMany({ where: { userId: reset.userId } }),
    ]);
    return response({ ok: true }, 200, request);
  } catch (error) { return failure(error, request); }
}
