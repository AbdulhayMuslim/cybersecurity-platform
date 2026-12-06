"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import Modal from "./Modal";

// The CMS collection-modal shell: every record form shares this frame.
export default function RecordModal({ title, onClose, onSave, saveDisabled = false, children }) {
  const firstFieldRef = useRef(null);
  return <Modal onClose={onClose} initialRef={firstFieldRef} titleId="admin-record-modal-title" panelClassName="flex max-h-[calc(100svh-2rem)] flex-col overflow-hidden !p-0">{(close, closeWithTransition) => <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); closeWithTransition(onSave); }}>
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-5 sm:px-6"><h2 id="admin-record-modal-title" className="min-w-0 truncate text-base font-semibold sm:text-lg">{title}</h2><button type="button" className="grid size-8 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary" onClick={close} aria-label="Close"><X size={17} /></button></header>
    <div className="min-h-0 flex-1 overflow-y-auto p-5 [scrollbar-color:var(--brand-primary)_rgb(243_128_34_/.1)] [scrollbar-width:thin] sm:p-6">{children(firstFieldRef)}</div>
    <footer className="flex h-12 shrink-0 items-center justify-end gap-2 border-t border-border px-5 sm:px-6"><button type="button" className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-muted hover:border-brand-primary hover:text-brand-primary" onClick={close}>Cancel</button><button type="submit" className="inline-flex h-8 items-center justify-center rounded-lg bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-50" disabled={saveDisabled}>Save</button></footer>
  </form>}</Modal>;
}
