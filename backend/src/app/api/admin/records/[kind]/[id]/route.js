import { requireUser, validEmail } from "@/lib/auth";
import { deleteRecord, updateRecord } from "@/lib/records";
import { prisma } from "@/lib/db";
import { sendEmailVerification } from "@/lib/emailVerification";
import { MailConfigurationError, MailDeliveryError } from "@/lib/mail";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function PUT(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const { kind, id } = await params; const auth = await requireUser(request, kind === "admins" ? "SUPER_ADMIN" : "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if ((kind === "admins" || kind === "students") && data?.email !== undefined && !validEmail(data.email)) return response({ error: "Enter a valid email." }, 400, request); const before = kind === "admins" || kind === "students" ? await prisma.user.findUnique({ where: { id } }) : null; const email = data?.email?.trim().toLowerCase(); if (before && email === before.email) delete data.email; const record = await updateRecord(kind, id, data); if (before && email && email !== before.email && email !== before.pendingEmail) await sendEmailVerification(id, email); return response({ record }, 200, request); }
  catch (error) { if (error instanceof MailConfigurationError || error instanceof MailDeliveryError) return response({ error: "Email updated, but verification mail could not be sent. Retry from the sign-in page." }, 503, request); if (error.code === "P2002") return response({ error: "A record with that value already exists." }, 409, request); if (["Choose a course.", "Invalid lesson content.", "Invalid quiz content."].includes(error.message)) return response({ error: error.message }, 400, request); return failure(error, request); }
}
export async function DELETE(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const { kind, id } = await params; const auth = await requireUser(request, kind === "admins" ? "SUPER_ADMIN" : "ADMIN"); if (auth.error) return auth.error; await deleteRecord(kind, id); return response({ ok: true }, 200, request); }
  catch (error) { if (error.message?.includes("Move or delete")) return response({ error: error.message }, 409, request); return failure(error, request); }
}
