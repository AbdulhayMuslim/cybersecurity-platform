"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, Replace, Trash2, UploadCloud, X } from "lucide-react";
import { courseImages } from "@/data/courseImages";
import { addMedia, mediaChangeEvent, mediaSizeError, mediaSizeLimitMb, readMedia, loadMedia } from "@/data/adminMediaLibrary";
import usePopupTransition from "@/components/shared/usePopupTransition";
import { popupBackdropMotion, popupPanelMotion } from "@/components/shared/dashboardMotion";
import MediaSizeErrorDialog from "@/components/admin/MediaSizeErrorDialog";

const builtInImages = Object.entries(courseImages).map(([id, url]) => ({ id, url, name: id.replaceAll("-", " ") }));

export default function CourseImageField({ field, value, onChange, onProcessingChange, surfaceClassName = "bg-background", fillHeight = false }) {
  const [picking, setPicking] = useState(false);

  return <div className={`col-span-full text-xs font-semibold text-foreground ${fillHeight ? "flex h-full min-h-0 flex-col" : "block"}`}>
    <span>{field.label}</span>
    {value ? <div className={`relative mt-2 overflow-hidden rounded-xl border border-border ${fillHeight ? "h-48 lg:h-auto lg:min-h-0 lg:flex-1" : "aspect-[16/7]"} ${surfaceClassName}`}>
      <Image src={value} alt="" fill sizes="(max-width: 640px) 100vw, 34rem" unoptimized={value.startsWith("data:")} className="object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-3 pb-3 pt-10">
        <button type="button" onClick={() => setPicking(true)} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 text-[.65rem] font-semibold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/25"><Replace size={13} /> Replace</button>
        <button type="button" onClick={() => onChange("")} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-red-300/50 bg-red-600/75 px-3 text-[.65rem] font-semibold text-white transition hover:bg-red-600"><Trash2 size={13} /> Remove</button>
      </div>
    </div> : <button type="button" onClick={() => setPicking(true)} className={`mt-2 grid w-full place-items-center content-center gap-1.5 rounded-xl border-2 border-dashed border-border p-4 text-center text-brand-primary transition-[border-color,background-color] duration-200 hover:border-brand-primary hover:bg-brand-primary/10 ${fillHeight ? "h-48 lg:h-auto lg:min-h-0 lg:flex-1" : "min-h-28"} ${surfaceClassName}`}><ImagePlus size={24} /><strong className="text-xs text-foreground">Choose from media library</strong></button>}
    {picking && <CourseMediaPicker onClose={() => setPicking(false)} onSelect={(url) => { onChange(url); setPicking(false); }} onProcessingChange={onProcessingChange} />}
  </div>;
}

function CourseMediaPicker({ onClose, onSelect, onProcessingChange }) {
  const { closing, close } = usePopupTransition(onClose);
  const [uploads, setUploads] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [sizeError, setSizeError] = useState(null);
  const inputRef = useRef(null);
  const browseRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    browseRef.current?.focus();
    const refresh = () => setUploads(readMedia().filter((item) => !item.type || item.type === "image"));
    loadMedia().catch(console.error);
    window.addEventListener(mediaChangeEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => { previousFocus?.focus?.(); window.removeEventListener(mediaChangeEvent, refresh); window.removeEventListener("storage", refresh); };
  }, []);

  const upload = async (file) => {
    if (!file || processing) return;
    if (!file.type.startsWith("image/")) { setError("Choose an image file."); return; }
    const oversized = mediaSizeError(file);
    if (oversized) { setSizeError(oversized); if (inputRef.current) inputRef.current.value = ""; return; }
    setProcessing(true);
    onProcessingChange(true);
    setError("");
    try {
      const image = await addMedia(file);
      close(() => onSelect(image.url));
    } catch (caught) {
      if (caught.status === 413) setSizeError({ name: file.name, size: file.size, type: "image", limitMb: mediaSizeLimitMb("image"), serverRejected: true });
      else setError(caught.message || "Could not add this image. Try another file.");
    } finally {
      setProcessing(false);
      onProcessingChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleKeys = (event) => {
    if ([...document.querySelectorAll('[aria-modal="true"]')].at(-1) !== dialogRef.current) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    if (event.key !== "Tab") return;
    const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])')];
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  return createPortal(<div className={`fixed inset-0 z-[170] grid place-items-center bg-black/55 p-3 backdrop-blur-sm motion-reduce:![animation-duration:1ms] sm:p-4 ${closing ? "animate-[admin-backdrop-out_.2s_ease-in_both]" : "animate-[admin-backdrop-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }} onKeyDown={handleKeys}>
    <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="admin-media-picker-title" className={`flex h-[min(100dvh-1.5rem,42rem)] w-full max-w-[52rem] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl motion-reduce:![animation-duration:1ms] sm:h-[min(100dvh-2rem,42rem)] ${closing ? "animate-[admin-panel-out_.2s_ease-in_both]" : "animate-[admin-panel-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`}>
      <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5"><h2 id="admin-media-picker-title" className="font-display text-lg font-bold">Media library</h2><button type="button" aria-label="Close media library" onClick={() => close()} className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted transition hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary"><X size={18} /></button></header>
      <div className={`mx-4 mb-4 mt-4 flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-4 py-3 text-center transition-[border-color,background-color] duration-200 sm:flex-row sm:text-left ${dragging ? "border-brand-primary bg-brand-primary/10" : "border-border bg-background"}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); upload(event.dataTransfer.files?.[0]); }}>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={processing} onChange={(event) => upload(event.target.files?.[0])} />
        <UploadCloud size={25} className="shrink-0 text-brand-primary" /><strong className="min-w-0 flex-1 text-xs">{processing ? "Adding image…" : "Drop an image here"}</strong><button ref={browseRef} type="button" disabled={processing} onClick={() => inputRef.current?.click()} className="inline-flex min-h-9 items-center justify-center rounded-xl bg-brand-primary px-4 text-xs font-semibold text-white transition hover:bg-brand-primary-hover disabled:opacity-50">{processing ? "Adding…" : "Browse files"}</button>
      </div>
      <h3 className="px-4 text-xs font-semibold sm:px-5">Available images</h3>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 sm:px-5"><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{[...uploads, ...builtInImages].map((image) => <button key={image.id} type="button" disabled={processing} onClick={() => close(() => onSelect(image.url))} className="group min-w-0 overflow-hidden rounded-xl border border-border bg-background p-1.5 text-left transition-[border-color,box-shadow] duration-200 hover:border-brand-primary hover:shadow-[0_10px_24px_rgb(15_23_42/.1)]"><span className="relative block aspect-[4/3] overflow-hidden rounded-lg"><Image src={image.url} alt="" fill sizes="(max-width: 640px) 45vw, 12rem" unoptimized={image.url.startsWith("data:")} className="object-cover" /></span><span className="mt-1.5 block truncate px-1 text-xs font-medium capitalize">{image.name}</span></button>)}</div></div>
      {error && <p className="border-t border-border px-4 py-3 text-xs text-red-600 dark:text-red-400" role="alert">{error}</p>}
    </section>
    {sizeError && <MediaSizeErrorDialog error={sizeError} onClose={() => setSizeError(null)} />}
  </div>, document.body);
}
