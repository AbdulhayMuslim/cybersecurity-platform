import { mediaApi } from "@/services/api";
export const mediaChangeEvent = "admin-media-library-change";
let media = [];
function notify() { window.dispatchEvent(new Event(mediaChangeEvent)); }
export function readMedia() { return media; }
export async function loadMedia() { const result = await mediaApi.list(); media = result.items; notify(); return media; }

export function mediaType(file) {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type === "application/pdf") return "file";
  return null;
}

function asDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

async function optimizeImage(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 480;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable.");
    const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.drawImage(bitmap, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    bitmap.close();
  }
}

export async function addMedia(file, { preserveOriginal = false } = {}) {
  const type = mediaType(file);
  if (!type) throw new Error("Choose an image, video, audio, or PDF file.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Choose a file smaller than 8 MB.");
  const url = type === "image" && !preserveOriginal ? await optimizeImage(file) : await asDataUrl(file);
  const { item } = await mediaApi.add({ name: file.name, url, type, size: file.size });
  media = [item, ...media]; notify();
  return item;
}

export async function removeMedia(ids) {
  await mediaApi.remove(ids); media = media.filter((item) => !ids.includes(item.id)); notify();
}

export function formatMediaSize(size) {
  if (!size) return "—";
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / 1024 / 1024).toFixed(1)} MB`;
}
