import { requireUser } from "@/lib/auth";
import { deleteRecord, updateRecord } from "@/lib/records";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
export async function PUT(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const { kind, id } = await params; return response({ record: await updateRecord(kind, id, await body(request)) }, 200, request); }
  catch (error) { if (error.code === "P2002") return response({ error: "A record with that value already exists." }, 409, request); return failure(error, request); }
}
export async function DELETE(request, { params }) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const { kind, id } = await params; await deleteRecord(kind, id); return response({ ok: true }, 200, request); }
  catch (error) { if (error.message?.includes("Move or delete")) return response({ error: error.message }, 409, request); return failure(error, request); }
}
