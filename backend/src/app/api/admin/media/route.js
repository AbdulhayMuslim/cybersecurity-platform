import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { body, checkOrigin, failure, options, response } from "@/lib/http";
import { rm } from "node:fs/promises";
import { imageLimit, storedMediaPath } from "@/lib/mediaStorage";
export const OPTIONS = options;
const view = (item) => ({ ...item, type: item.type.toLowerCase() });
function validImageData(url) {
  const match = /^data:image\/(?:jpeg|png|webp|gif);base64,([a-z0-9+/=]+)$/i.exec(url);
  return match && Buffer.byteLength(match[1], "base64") <= imageLimit;
}
export async function GET(request) {
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; return response({ items: (await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } })).map(view) }, 200, request); } catch (error) { return failure(error, request); }
}
export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!data || !["image", "audio", "file"].includes(data.type) || typeof data.name !== "string" || typeof data.url !== "string" || !Number.isInteger(data.size) || data.size < 1 || data.size > (data.type === "image" ? imageLimit : 8 * 1024 * 1024) || data.url.length > (data.type === "image" ? 3 * 1024 * 1024 : 12000000) || (data.type === "image" && !validImageData(data.url))) return response({ error: "Invalid media or file size." }, 400, request); const item = await prisma.mediaAsset.create({ data: { name: data.name.slice(0, 255), url: data.url, type: data.type.toUpperCase(), size: data.size, uploadedById: auth.user.id } }); return response({ item: view(item) }, 201, request); } catch (error) { return failure(error, request); }
}
export async function DELETE(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  try { const auth = await requireUser(request, "ADMIN"); if (auth.error) return auth.error; const data = await body(request); if (!Array.isArray(data?.ids) || data.ids.length > 100) return response({ error: "Invalid selection." }, 400, request); const stored = await prisma.mediaAsset.findMany({ where: { id: { in: data.ids }, type: "VIDEO" }, select: { id: true, url: true } }); await prisma.mediaAsset.deleteMany({ where: { id: { in: data.ids } } }); await Promise.allSettled(stored.filter((item) => item.url.includes(`/api/media/${item.id}`)).map((item) => rm(storedMediaPath(item.id), { force: true }))); return response({ ok: true }, 200, request); } catch (error) { return failure(error, request); }
}
