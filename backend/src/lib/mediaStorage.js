import path from "node:path";

export const mediaStorageDir = process.env.MEDIA_STORAGE_DIR || path.join(process.cwd(), ".local", "media");
export const imageLimit = 2 * 1024 * 1024;
export const videoLimit = 500 * 1024 * 1024;

export function storedMediaPath(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid media ID.");
  return path.join(/* turbopackIgnore: true */ mediaStorageDir, id);
}
