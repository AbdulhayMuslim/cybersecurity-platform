import { prisma } from "@/lib/db";
import { cookieName, tokenHash } from "@/lib/auth";
import { checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const token = request.cookies.get(cookieName)?.value;
    if (token) await prisma.session.deleteMany({ where: { tokenHash: tokenHash(token) } });
    const result = response({ ok: true }, 200, request);
    result.cookies.delete(cookieName);
    return result;
  } catch (error) { return failure(error, request); }
}
