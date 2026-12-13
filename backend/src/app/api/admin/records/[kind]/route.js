import { requireUser, validEmail, validPassword } from "@/lib/auth";
import { createRecord, listRecords } from "@/lib/records";
import { assertMailConfigured, MailConfigurationError, MailDeliveryError } from "@/lib/mail";
import { sendEmailVerification } from "@/lib/emailVerification";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request, { params }) {
  try { const kind = (await params).kind; const auth = await requireUser(request, kind === "admins" ? "SUPER_ADMIN" : "ADMIN"); if (auth.error) return auth.error; const records = await listRecords(kind); return records ? response({ records }, 200, request) : response({ error: "Unknown category." }, 404, request); } catch (error) { return failure(error, request); }
}
export async function POST(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const kind = (await params).kind; const auth = await requireUser(request, kind === "admins" ? "SUPER_ADMIN" : "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!data || typeof data.title !== "string" && typeof data.name !== "string") return response({ error: "Invalid record." }, 400, request); if (kind === "students" || kind === "admins") { if (!data.name.trim() || data.name.length > 160 || !validEmail(data.email) || !validPassword(data.password) || data.password !== data.confirmPassword) return response({ error: "Enter a name, valid email, matching passwords of 8 to 128 characters." }, 400, request); assertMailConfigured(); } const record = await createRecord(kind, data); if (kind === "admins" || kind === "students") await sendEmailVerification(record.id, data.email.trim().toLowerCase()); return response({ record }, 201, request); }
  catch (error) { if (error instanceof MailConfigurationError || error instanceof MailDeliveryError) return response({ error: "Verification email could not be sent. If the account was created, resend verification from the sign-in page." }, 503, request); if (error.code === "P2002") return response({ error: "This record already exists." }, 409, request); if (["Choose a course.", "Invalid lesson content.", "Invalid quiz content."].includes(error.message)) return response({ error: error.message }, 400, request); return failure(error, request); }
}
