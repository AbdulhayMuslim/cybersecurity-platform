import { requireUser } from "@/lib/auth";
import { createRecord, listRecords } from "@/lib/records";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function GET(request, { params }) {
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const records = await listRecords((await params).kind); return records ? response({ records }, 200, request) : response({ error: "Unknown category." }, 404, request); } catch (error) { return failure(error, request); }
}
export async function POST(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!data || typeof data.title !== "string" && typeof data.name !== "string") return response({ error: "Invalid record." }, 400, request); return response({ record: await createRecord((await params).kind, data) }, 201, request); }
  catch (error) { if (error.code === "P2002") return response({ error: "This record already exists." }, 409, request); if (error.message === "Choose a course.") return response({ error: error.message }, 400, request); return failure(error, request); }
}
