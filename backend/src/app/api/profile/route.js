import { prisma } from "@/lib/db";
import { publicUser, requireUser, validEmail } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request) {
  try { const auth = await requireUser(request); return auth.error ?? response({ profile: publicUser(auth.user) }, 200, request); } catch (error) { return failure(error, request); }
}
export async function PUT(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request);
    if (auth.error) return auth.error;
    const data = await body(request);
    if (data?.userId !== undefined && data.userId !== auth.user.id) {
      return response({ error: "The signed-in account changed. Reload this page before saving." }, 409, request);
    }
    if (!data ||
      data.name !== undefined && (typeof data.name !== "string" || !data.name.trim() || data.name.length > 160) ||
      data.email !== undefined && !validEmail(data.email) ||
      data.avatarUrl !== undefined && data.avatarUrl !== null && (typeof data.avatarUrl !== "string" || data.avatarUrl.length > 600000)) {
      return response({ error: "Invalid profile." }, 400, request);
    }
    const email = data.email?.trim().toLowerCase();
    if (email && email !== auth.user.email && await prisma.user.findFirst({ where: { email, id: { not: auth.user.id } } })) {
      return response({ error: "This email is already linked to another account. Choose a different address." }, 409, request);
    }
    const user = await prisma.user.update({
      where: { id: auth.user.id },
      data: { name: data.name?.trim(), ...(email && email !== auth.user.email ? { pendingEmail: email } : {}), avatarUrl: data.avatarUrl },
    });
    return response({ profile: publicUser(user) }, 200, request);
  } catch (error) {
    if (error.code === "P2002") return response({ error: "This email is already linked to another account. Choose a different address." }, 409, request);
    return failure(error, request);
  }
}
