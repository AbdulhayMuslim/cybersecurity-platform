"use client";

import AppButton from "@/components/shared/AppButton";

import { useRef } from "react";
import { FileWarning, X } from "lucide-react";
import Modal from "@/components/shared/Modal";

export default function MediaSizeErrorDialog({ error, onClose }) {
  const closeRef = useRef(null);
  const typeLabel = error.type === "image" ? "image" : error.type === "video" ? "video" : "file";
  const actualMb = (error.size / 1024 / 1024).toFixed(2);

  return <Modal alert aboveMedia titleId="media-size-error-title" initialRef={closeRef} onClose={onClose} panelClassName="!max-w-md">{(close) => <div className="text-center">
    <AppButton ref={closeRef} type="button" onClick={close} aria-label="Close size warning" className="absolute right-4 top-4 grid size-9 place-items-center rounded-xl border border-border text-muted transition hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary"><X size={18} /></AppButton>
    <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-brand-primary/20 bg-brand-primary/10 text-brand-primary"><FileWarning size={30} strokeWidth={1.8} /></span>
    <h2 id="media-size-error-title" className="mt-5 font-display text-xl font-bold text-foreground">{error.serverRejected ? "Upload size rejected" : "File is too large"}</h2>
    <p className="mt-2 text-sm leading-6 text-muted">{error.serverRejected ? `The server rejected this ${typeLabel} upload. The app allows up to ${error.limitMb} MB; the server may have a lower limit.` : `Choose a ${typeLabel} that is ${error.limitMb} MB or smaller.`}</p>
    <div className="mt-5 min-w-0 rounded-xl border border-border bg-background p-4 text-left"><p className="truncate text-sm font-semibold text-foreground" title={error.name}>{error.name}</p><div className="mt-3 grid grid-cols-2 gap-3"><div className="rounded-lg bg-red-500/10 px-3 py-2"><span className="block text-[.65rem] font-semibold uppercase tracking-wide text-muted">Your file</span><strong className="mt-1 block text-sm text-red-600 dark:text-red-400">{actualMb} MB</strong></div><div className="rounded-lg bg-brand-primary/10 px-3 py-2"><span className="block text-[.65rem] font-semibold uppercase tracking-wide text-muted">Maximum</span><strong className="mt-1 block text-sm text-brand-primary">{error.limitMb} MB</strong></div></div></div>
    <AppButton type="button" onClick={close} className="mt-6 min-h-11 w-full rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover">Choose another file</AppButton>
  </div>}</Modal>;
}
