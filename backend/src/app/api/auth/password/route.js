import { prisma } from "@/lib/db";
import { hashPassword, requireUser, validPassword, verifyPassword } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request); if (auth.error) return auth.error;
    const data = await body(request);
    if (!verifyPassword(data?.currentPassword, auth.user.passwordHash) || !validPassword(data?.password)) return response({ error: "Check your current password and use at least 8 characters." }, 400, request);
    await prisma.user.update({ where: { id: auth.user.id }, data: { passwordHash: hashPassword(data.password) } });
    await prisma.session.deleteMany({ where: { userId: auth.user.id } });
    const result = response({ ok: true }, 200, request); result.cookies.delete("am_security_session"); return result;
  } catch (error) { return failure(error, request); }
}
