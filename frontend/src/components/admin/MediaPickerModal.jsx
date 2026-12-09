"use client";

import AppButton from "@/components/shared/AppButton";



import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, FileText, Music2, UploadCloud, X } from "lucide-react";
import { addMedia, formatMediaSize, mediaChangeEvent, mediaSizeError, mediaSizeLimitMb, mediaType, readMedia, loadMedia } from "@/data/adminMediaLibrary";
import MediaSizeErrorDialog from "@/components/admin/MediaSizeErrorDialog";
import englishMedia from "@/components/admin/rich-text-editor/locales/en-media.json";
import usePopupTransition from "@/components/shared/usePopupTransition";
import { popupBackdropMotion, popupPanelMotion } from "@/components/shared/dashboardMotion";
import useModalFocus from "@/components/shared/useModalFocus";

const accepts = {
  image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  video: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
};

function formatOf(item) {
  return item.name?.split(".").at(-1)?.toUpperCase() || item.type?.toUpperCase() || "—";
}

export default function MediaPickerModal({ content = englishMedia, acceptedKinds = ["image"], onClose, onSelect, onProcessingChange }) {
  const { closing, close } = usePopupTransition(onClose);
  const [items, setItems] = useState([]);
  const [dimensions, setDimensions] = useState({});
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [sizeError, setSizeError] = useState(null);
  const inputRef = useRef(null);
  const dialogRef = useModalFocus({ onClose: close });
  const allowedTypes = acceptedKinds.flatMap((kind) => accepts[kind] || []);
  const visible = items;

  useEffect(() => {
    const refresh = () => setItems(readMedia());
    loadMedia().catch((caught) => setError(caught.message || "Could not load media library."));
    window.addEventListener(mediaChangeEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener(mediaChangeEvent, refresh); window.removeEventListener("storage", refresh); };
  }, []);

  useEffect(() => {
    let active = true;
    visible.forEach((item) => {
      if (dimensions[item.id]) return;
      if (item.type === "video") {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => { if (active) setDimensions((current) => ({ ...current, [item.id]: `${video.videoWidth} × ${video.videoHeight}` })); };
        video.src = item.url;
      } else if (item.type === "image") {
        const image = new Image();
        image.onload = () => { if (active) setDimensions((current) => ({ ...current, [item.id]: `${image.naturalWidth} × ${image.naturalHeight}` })); };
        image.src = item.url;
      }
    });
    return () => { active = false; };
  }, [visible, dimensions]);

  const select = (item) => close(() => onSelect(item));
  const upload = async (file) => {
    if (!file || uploading) return;
    if (!allowedTypes.includes(file.type)) { setError(content.picker.errorType || "Choose a supported image or video file."); return; }
    const oversized = mediaSizeError(file);
    if (oversized) { setSizeError(oversized); if (inputRef.current) inputRef.current.value = ""; return; }
    setUploading(true);
    onProcessingChange?.(true);
    setError("");
    try {
      select(await addMedia(file, { preserveOriginal: true }));
    } catch (caught) {
      if (caught.status === 413) setSizeError({ name: file.name, size: file.size, type: mediaType(file), limitMb: mediaSizeLimitMb(mediaType(file)), serverRejected: true });
      else setError(caught.message || content.picker.errorUpload || "Could not upload this file.");
    } finally {
      setUploading(false);
      onProcessingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return createPortal(<div className={`[--admin-brand:var(--brand-primary)] [--admin-brand-soft:color-mix(in_srgb,var(--admin-brand)_12%,var(--admin-card))] [--admin-card:#fff] [--admin-heading:#172033] [--admin-muted:#68738a] [--admin-border:#e4e8f0] [--admin-control-soft:#f3f5f9] [--editor-field:#f7f9fc] [--editor-input:#f3f6fa] [--editor-field-border:#cfd8e5] dark:[--admin-brand-soft:color-mix(in_srgb,var(--admin-brand)_18%,transparent)] dark:[--admin-card:#1d2a3a] dark:[--admin-heading:#f7f9fd] dark:[--admin-muted:#b4bfd1] dark:[--admin-border:#39465b] dark:[--admin-control-soft:#223044] dark:[--editor-field:#212d3e] dark:[--editor-input:#111a27] dark:[--editor-field-border:#45546c] fixed inset-0 z-[180] grid place-items-center bg-black/55 p-3 backdrop-blur-sm sm:p-4 ${popupBackdropMotion(closing)}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="lesson-media-picker-title" className={`flex h-[min(100dvh-1.5rem,42rem)] w-full max-w-[52rem] flex-col overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-2xl sm:h-[min(100dvh-2rem,42rem)] ${popupPanelMotion(closing)}`}>
      <header className="flex items-center justify-between gap-4 border-b border-admin-border px-4 py-3 sm:px-5"><h2 id="lesson-media-picker-title" className="text-lg font-semibold text-admin-heading">{content.picker.title || "Media library"}</h2><AppButton type="button" onClick={() => close()} aria-label={content.picker.close || "Close"} className="grid size-9 place-items-center rounded-xl border border-admin-border text-admin-muted hover:border-admin-brand hover:text-admin-brand"><X size={18} /></AppButton></header>
      <div className={`mx-4 mb-4 mt-4 flex flex-col items-center gap-3 rounded-xl border-2 border-dashed bg-(--editor-input) px-4 py-3 text-center transition sm:flex-row sm:text-start ${dragging ? "border-admin-brand bg-admin-brand-soft" : "border-(--editor-field-border)"}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); upload(event.dataTransfer.files?.[0]); }}>
        <input ref={inputRef} type="file" accept={allowedTypes.join(",")} className="sr-only" disabled={uploading} onChange={(event) => upload(event.target.files?.[0])} />
        <UploadCloud size={25} className="shrink-0 text-admin-brand" /><div className="min-w-0 flex-1"><strong className="block text-xs text-admin-heading">{uploading ? content.picker.uploading : content.picker.drop}</strong><span className="text-[.65rem] text-admin-muted">{acceptedKinds.includes("video") ? acceptedKinds.includes("image") ? content.picker.formatsMedia : content.picker.formatsVideo : content.picker.formatsImage}</span></div><AppButton type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="min-h-9 rounded-xl bg-admin-brand px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50">{uploading ? content.picker.uploadingButton : content.picker.browse}</AppButton>
      </div>
      <h3 className="px-4 text-xs font-semibold text-admin-heading sm:px-5">{content.picker.uploaded}</h3>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 sm:px-5">{visible.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{visible.map((item) => <AppButton key={item.id} type="button" disabled={uploading || !acceptedKinds.includes(item.type)} onClick={() => select(item)} aria-label={`${acceptedKinds.includes(item.type) ? "Select" : "Unavailable for this field:"} ${item.name}`} className="group relative min-w-0 overflow-hidden rounded-xl border border-admin-border bg-(--editor-field) text-start text-admin-heading transition hover:border-admin-brand hover:shadow-[0_10px_24px_rgb(15_23_42_/.1)] disabled:cursor-not-allowed disabled:opacity-50">
        {item.type === "video" ? <video src={item.url} muted preload="metadata" className="block aspect-[4/3] w-full object-cover" /> : item.type === "image" ? <img src={item.url} alt="" className="block aspect-[4/3] w-full object-cover" /> : <span className="grid aspect-[4/3] w-full place-items-center text-admin-brand">{item.type === "audio" ? <Music2 size={36} /> : <FileText size={36} />}</span>}
        <span className="absolute inset-x-2 bottom-2 rounded-lg bg-slate-950/80 px-2 py-1.5 text-white opacity-100 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100"><strong className="block truncate text-[.6875rem]">{item.name}</strong><small className="block truncate text-[.6rem] text-white/80">{formatMediaSize(item.size)} · {formatOf(item)} · {dimensions[item.id] || "—"}</small></span><Check className="absolute right-2 top-2 text-white opacity-0 transition-opacity duration-200 ease-out motion-reduce:transition-none group-hover:opacity-100 group-focus-visible:opacity-100" size={15} />
      </AppButton>)}</div> : <p className="py-6 text-center text-xs text-admin-muted">{content.picker.empty}</p>}</div>
      {error && <p role="alert" className="border-t border-admin-border px-4 py-3 text-xs text-red-600 dark:text-red-300">{error}</p>}
    </section>
    {sizeError && <MediaSizeErrorDialog error={sizeError} onClose={() => setSizeError(null)} />}
  </div>, document.body);
}
