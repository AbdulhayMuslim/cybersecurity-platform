import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { failure, response } from "@/lib/http";
import { storedMediaPath } from "@/lib/mediaStorage";

export const runtime = "nodejs";
const mimeTypes = { mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg", ogg: "video/ogg", mov: "video/quicktime" };

export async function GET(request, { params }) {
  try {
    const auth = await requireUser(request);
    if (auth.error) return auth.error;
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return response({ error: "Media not found." }, 404, request);
    const item = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!item || item.type !== "VIDEO") return response({ error: "Media not found." }, 404, request);
    const filePath = storedMediaPath(id);
    let info;
    try { info = await stat(filePath); } catch { return response({ error: "Media not found." }, 404, request); }
    const size = info.size;
    const range = request.headers.get("range");
    const match = range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range && !match) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const start = match ? Number(match[1]) : 0;
    const end = match && match[2] ? Number(match[2]) : size - 1;
    if (start >= size || end >= size || end < start) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const extension = item.name.split(".").at(-1)?.toLowerCase();
    const headers = { "Content-Type": mimeTypes[extension] || "application/octet-stream", "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
    if (match) headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    return new Response(Readable.toWeb(createReadStream(filePath, { start, end })), { status: match ? 206 : 200, headers });
  } catch (error) { return failure(error, request); }
}
