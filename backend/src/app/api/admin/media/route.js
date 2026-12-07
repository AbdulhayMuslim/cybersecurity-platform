import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
export const OPTIONS = options;
const view = (item) => ({ ...item, type: item.type.toLowerCase() });
export async function GET(request) {
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; return response({ items: (await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } })).map(view) }, 200, request); } catch (error) { return failure(error, request); }
}
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!data || !["image", "video", "audio", "file"].includes(data.type) || typeof data.name !== "string" || typeof data.url !== "string" || data.url.length > 12000000 || !Number.isInteger(data.size) || data.size > 8 * 1024 * 1024) return response({ error: "Invalid media." }, 400, request); const item = await prisma.mediaAsset.create({ data: { name: data.name.slice(0, 255), url: data.url, type: data.type.toUpperCase(), size: data.size, uploadedById: auth.user.id } }); return response({ item: view(item) }, 201, request); } catch (error) { return failure(error, request); }
}
export async function DELETE(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!Array.isArray(data?.ids) || data.ids.length > 100) return response({ error: "Invalid selection." }, 400, request); await prisma.mediaAsset.deleteMany({ where: { id: { in: data.ids } } }); return response({ ok: true }, 200, request); } catch (error) { return failure(error, request); }
}
