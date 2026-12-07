import { prisma } from "@/lib/db";
import { newToken, tokenHash } from "@/lib/auth";
import { sendResetLink } from "@/lib/mail";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const data = await body(request);
    const user = typeof data?.email === "string" ? await prisma.user.findUnique({ where: { email: data.email.trim().toLowerCase() } }) : null;
    if (user?.status === "ACTIVE") {
      const token = newToken();
      await prisma.passwordReset.create({ data: { userId: user.id, tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 3600000) } });
      await sendResetLink(user.email, token);
    }
    return response({ ok: true }, 200, request);
  } catch (error) { return failure(error, request); }
}
