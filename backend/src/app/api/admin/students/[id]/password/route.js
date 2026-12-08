import { prisma } from "@/lib/db";
import { hashPassword, requireUser, validPassword, verifyPassword } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function PUT(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try {
    const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error;
    const data = await body(request);
    if (!validPassword(data?.password)) return response({ error: "Use a password of at least 8 characters." }, 400, request);
    if (!verifyPassword(data?.currentPassword, auth.user.passwordHash)) return response({ error: "Your current password is incorrect." }, 403, request);
    const id = (await params).id;
    const student = await prisma.user.findFirst({ where: { id, role: "STUDENT" } });
    if (!student) return response({ error: "Student not found." }, 404, request);
    await prisma.$transaction([
      prisma.user.update({ where: { id }, data: { passwordHash: hashPassword(data.password) } }),
      prisma.session.deleteMany({ where: { userId: id } }),
    ]);
    return response({ ok: true }, 200, request);
  } catch (error) { return failure(error, request); }
}
