"use client";

import AppButton from "@/components/shared/AppButton";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { CheckCircle2, Eye, FileImage, ImagePlus, LoaderCircle, Music2, Trash2, UploadCloud, Video, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { addMedia, formatMediaSize, hideMedia, mediaChangeEvent, mediaSizeError, mediaSizeLimitMb, mediaType, readMedia, loadMedia, removeMedia, restoreMedia } from "@/data/adminMediaLibrary";
import usePopupTransition from "@/components/shared/usePopupTransition";
import DeleteDialog from "@/components/shared/DeleteDialog";
import SearchField from "@/components/shared/SearchField";
import MediaSizeErrorDialog from "@/components/admin/MediaSizeErrorDialog";
import { toast } from "sonner";
import { showUndoDeleteToast, undoWindowMs } from "@/components/shared/undoDeleteToast";

const filters = [["all", "All"], ["image", "Images"], ["video", "Videos"], ["file", "Files"]];

function MediaThumbnail({ item }) {
  if (item.type === "video") return <video src={item.url} muted preload="metadata" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />;
  if (item.type === "audio") return <Music2 size={36} className="text-brand-primary" />;
  if (item.type === "file") return <FileImage size={36} className="text-brand-primary" />;
  return <span className="relative size-full"><Image src={item.url} alt="" fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105" /></span>;
}

function MediaPreview({ item, onClose }) {
  const { closing, close } = usePopupTransition(onClose);
  const [dimensions, setDimensions] = useState("—");
  const dialogRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = [...dialogRef.current.querySelectorAll('a[href], button:not([disabled]), audio[controls], video[controls]')];
      if (!focusables.length) { event.preventDefault(); dialogRef.current.focus(); return; }
      const first = focusables[0], last = focusables.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus?.(); };
  }, [close]);
  return createPortal(<div className={`fixed inset-0 z-[170] grid place-items-center bg-black/70 p-3 backdrop-blur-sm motion-reduce:![animation-duration:1ms] ${closing ? "animate-[admin-backdrop-out_.2s_ease-in_both]" : "animate-[admin-backdrop-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="media-preview-title" className={`flex max-h-[calc(100dvh-1.5rem)] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl motion-reduce:![animation-duration:1ms] ${closing ? "animate-[admin-panel-out_.2s_ease-in_both]" : "animate-[admin-panel-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`}>
      <header className="flex items-center gap-2 border-b border-border px-3 py-2 sm:px-4"><h2 id="media-preview-title" className="min-w-0 flex-1 truncate text-sm font-semibold">{item.name}</h2><span className="rounded-lg bg-brand-primary/10 px-2 py-1 text-[.65rem] text-brand-primary">{formatMediaSize(item.size)}</span>{item.type !== "audio" && item.type !== "file" && <span className="rounded-lg bg-brand-primary/10 px-2 py-1 text-[.65rem] text-brand-primary">{dimensions}</span>}<AppButton type="button" onClick={() => close()} aria-label="Close preview" className="grid size-8 place-items-center rounded-lg border border-border text-muted hover:border-brand-primary hover:text-brand-primary"><X size={17} /></AppButton></header>
      <div className="grid min-h-0 place-items-center overflow-auto bg-[#0d1118]">{item.type === "video" ? <video src={item.url} controls autoPlay onLoadedMetadata={(event) => setDimensions(`${event.currentTarget.videoWidth} × ${event.currentTarget.videoHeight}`)} className="max-h-[calc(100dvh-6rem)] max-w-[calc(100vw-1.5rem)]" /> : item.type === "audio" ? <audio src={item.url} controls autoPlay className="m-6 w-[min(32rem,calc(100vw-4rem))]" /> : item.type === "file" ? <a href={item.url} download={item.name} className="m-8 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white">Download PDF</a> : <Image src={item.url} alt={item.name} width={1200} height={900} unoptimized onLoad={(event) => setDimensions(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}`)} className="max-h-[calc(100dvh-6rem)] max-w-[calc(100vw-1.5rem)] object-contain" />}</div>
    </section>
  </div>, document.body);
}

export default function MediaLibraryPage() {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(() => new Set());
  const [preview, setPreview] = useState(null);
  const [pendingDeletion, setPendingDeletion] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [sizeError, setSizeError] = useState(null);
  useEffect(() => {
    const refresh = () => setItems(readMedia().map((item) => ({ ...item, type: item.type || "image" })));
    loadMedia().catch((caught) => setError(caught.message || "Could not load media library."));
    window.addEventListener(mediaChangeEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener(mediaChangeEvent, refresh); window.removeEventListener("storage", refresh); };
  }, []);
  const visible = useMemo(() => items.filter((item) => (filter === "all" || item.type === filter) && item.name.toLowerCase().includes(query.trim().toLowerCase())), [items, filter, query]);
  const allSelected = visible.length > 0 && visible.every((item) => selected.has(item.id));
  const toggle = (id) => setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const toggleAll = () => setSelected((current) => { const next = new Set(current); visible.forEach((item) => { if (allSelected) next.delete(item.id); else next.add(item.id); }); return next; });
  const upload = async (files) => {
    if (!files?.length || uploading) return;
    setUploading(true); setError(""); setUploadProgress(0);
    const errors = [];
    for (const [index, file] of [...files].entries()) {
      const oversized = mediaSizeError(file);
      if (oversized) { setSizeError((current) => current || oversized); }
      else try { await addMedia(file); } catch (caught) {
        if (caught.status === 413) setSizeError((current) => current || { name: file.name, size: file.size, type: mediaType(file), limitMb: mediaSizeLimitMb(mediaType(file)), serverRejected: true });
        else errors.push(`${file.name}: ${caught.message}`);
      }
      setUploadProgress(Math.round(((index + 1) / files.length) * 100));
    }
    if (errors.length) setError(errors.join(" "));
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };
  const remove = (ids) => {
    if (!ids.length) return;
    hideMedia(ids);
    setSelected((current) => { const next = new Set(current); ids.forEach((id) => next.delete(id)); return next; });
    if (preview && ids.includes(preview.id)) setPreview(null);
    setError("");
    let timer;
    const undo = () => { window.clearTimeout(timer); restoreMedia(ids); dismiss(); toast.success("Deletion undone."); };
    const label = ids.length === 1 ? "Media file" : `${ids.length} media files`;
    const { dismiss } = showUndoDeleteToast(`${label} deleted.`, undo);
    timer = window.setTimeout(async () => {
      dismiss();
      try { await removeMedia(ids); }
      catch { restoreMedia(ids); setError("Could not delete media. Try again."); }
    }, undoWindowMs);
  };
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Media library" />
    <div className="flex justify-end"><AppButton type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgb(243_128_34_/.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-primary-hover disabled:opacity-60">{uploading ? <LoaderCircle size={17} className="animate-spin" /> : <ImagePlus size={17} />}{uploading ? `Uploading ${uploadProgress}%` : "Upload media"}</AppButton><input ref={inputRef} type="file" multiple accept="image/*,video/*,audio/*,application/pdf" className="sr-only" onChange={(event) => upload(event.target.files)} /></div>
    {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
    <div className="grid gap-2 rounded-2xl border border-border bg-surface p-2 md:grid-cols-[minmax(15rem,.7fr)_minmax(20rem,1fr)]"><SearchField compact placeholder="Search media" value={query} onChange={setQuery} /><div className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-background p-1">{filters.map(([value, label]) => <AppButton key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`min-h-8 rounded-lg px-1 text-[.7rem] font-semibold transition sm:px-2 ${filter === value ? "bg-brand-primary text-white" : "text-muted hover:bg-brand-primary/10 hover:text-brand-primary"}`}>{label}</AppButton>)}</div></div>
    <div className={`flex min-h-12 items-center gap-3 rounded-2xl border px-3 py-2 ${selected.size ? "border-brand-primary/50 bg-brand-primary/10" : "border-border bg-surface"}`}><label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="size-4 accent-orange-500" />Select all</label><span className="mr-auto text-xs text-muted">{selected.size} selected</span><AppButton type="button" disabled={!selected.size} onClick={() => setPendingDeletion([...selected])} aria-label="Delete selected media" className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 text-xs font-semibold text-red-500 hover:bg-red-500/20 disabled:opacity-40"><Trash2 size={15} /><span className="hidden sm:inline">Delete selected</span></AppButton></div>
    {visible.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">{visible.map((item) => <article key={item.id} className={`relative overflow-hidden rounded-2xl border bg-surface shadow-[0_8px_24px_rgb(15_23_42_/.05)] transition duration-300 hover:border-brand-primary hover:shadow-[0_16px_38px_rgb(15_23_42_/.1)] ${selected.has(item.id) ? "border-brand-primary" : "border-border"}`}><label className="absolute left-2.5 top-2.5 z-10 cursor-pointer"><input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(item.id)} className="peer sr-only" /><span className="grid size-5 place-items-center rounded-lg bg-black/60 text-white peer-checked:text-brand-primary"><CheckCircle2 size={15} /></span><span className="sr-only">Select {item.name}</span></label><AppButton type="button" onClick={() => setPreview(item)} aria-label={`Preview ${item.name}`} className="group relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-background"><MediaThumbnail item={item} /><span className="absolute inset-0 grid place-items-center bg-black/50 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"><span className="inline-flex items-center gap-2"><Eye size={18} />Preview</span></span></AppButton><div className="flex items-center gap-1.5 px-2 py-2"><strong className="min-w-0 flex-1 truncate text-xs" title={item.name}>{item.name}</strong><AppButton type="button" onClick={() => setPendingDeletion([item.id])} aria-label={`Delete ${item.name}`} className="grid size-7 shrink-0 place-items-center rounded-lg border border-red-500/30 text-red-500 transition hover:bg-red-500/10"><Trash2 size={14} /></AppButton></div></article>)}</div> : <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-border bg-surface p-6 text-center"><div><UploadCloud size={32} className="mx-auto text-brand-primary" /><h2 className="mt-3 text-sm font-bold">No media found</h2><p className="mt-1 text-xs text-muted">{items.length ? "Try another search or filter." : "Upload media to add it to your library."}</p></div></div>}
    {preview && <MediaPreview item={preview} onClose={() => setPreview(null)} />}
    {sizeError && <MediaSizeErrorDialog error={sizeError} onClose={() => setSizeError(null)} />}
    {pendingDeletion && <DeleteDialog onClose={() => setPendingDeletion(null)} onConfirm={() => remove(pendingDeletion)} description={`Delete ${pendingDeletion.length === 1 ? "this file" : `${pendingDeletion.length} files`} from the media library? You can undo this for five seconds.`} />}
  </div>;
}
