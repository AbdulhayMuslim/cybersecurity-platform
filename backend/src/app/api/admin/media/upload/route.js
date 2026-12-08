import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { checkOrigin, failure, options, response } from "@/lib/http";
import { mediaStorageDir, storedMediaPath, videoLimit } from "@/lib/mediaStorage";

export const runtime = "nodejs";
export const OPTIONS = options;
const videoExtensions = { "video/mp4": ["mp4"], "video/webm": ["webm"], "video/ogg": ["ogv", "ogg"], "video/quicktime": ["mov"] };

export async function POST(request) {
  if (!checkOrigin(request)) return response({ error: "Invalid origin." }, 403, request);
  const auth = await requireUser(request, "ADMIN");
  if (auth.error) return auth.error;

  const name = new URL(request.url).searchParams.get("name")?.trim();
  const mimeType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  const declaredSize = Number(request.headers.get("content-length"));
  const extension = name?.split(".").at(-1)?.toLowerCase();
  if (!name || name.length > 255 || !videoExtensions[mimeType]?.includes(extension) || !request.body) return response({ error: "Choose a supported video file." }, 400, request);
  if (Number.isFinite(declaredSize) && declaredSize > videoLimit) return response({ error: "Videos must be 500 MB or smaller." }, 413, request);

  const id = randomUUID();
  const filePath = storedMediaPath(id);
  let size = 0;
  try {
    await mkdir(mediaStorageDir, { recursive: true });
    await pipeline(Readable.fromWeb(request.body), new Transform({
      transform(chunk, encoding, callback) {
        size += chunk.length;
        callback(size > videoLimit ? new Error("MEDIA_TOO_LARGE") : null, chunk);
      },
    }), createWriteStream(filePath, { flags: "wx" }));
    if (!size) { await rm(filePath, { force: true }); return response({ error: "Choose a nonempty video file." }, 400, request); }
    const url = new URL(`/api/media/${id}`, process.env.BACKEND_ORIGIN || request.url).toString();
    const item = await prisma.mediaAsset.create({ data: { id, name, url, type: "VIDEO", size, uploadedById: auth.user.id } });
    return response({ item: { ...item, type: "video" } }, 201, request);
  } catch (error) {
    await rm(filePath, { force: true });
    if (error.message === "MEDIA_TOO_LARGE") return response({ error: "Videos must be 500 MB or smaller." }, 413, request);
    return failure(error, request);
  }
}
