"use client";

import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import Modal from "./Modal";

// The CMS collection-modal shell: every record form shares this frame.
export default function RecordModal({ title, headerActions, scrollKey, onClose, onSave, saveDisabled = false, wide = false, children }) {
  const firstFieldRef = useRef(null);
  const contentRef = useRef(null);
  const scrollPositions = useRef(new Map());
  useLayoutEffect(() => {
    if (scrollKey == null || !contentRef.current) return;
    const content = contentRef.current;
    const positions = scrollPositions.current;
    content.scrollTop = positions.get(scrollKey) ?? 0;
    return () => { positions.set(scrollKey, content.scrollTop); };
  }, [scrollKey]);
  return <Modal onClose={onClose} initialRef={firstFieldRef} titleId="admin-record-modal-title" panelClassName={`cms-record-modal flex !max-h-[calc(100svh-1rem)] flex-col overflow-hidden !p-0 sm:!max-h-[calc(100svh-2rem)] ${wide ? "!max-w-5xl" : ""}`}>{(close, closeWithTransition) => <form className="flex min-h-0 min-w-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); closeWithTransition(onSave); }}>
    <header className={`flex shrink-0 gap-2 border-b border-border px-3 py-2 sm:min-h-12 sm:items-center sm:justify-between sm:px-6 ${headerActions ? "flex-col sm:flex-row" : "items-center justify-between"}`}><div className="flex min-w-0 items-center justify-between gap-2"><h2 id="admin-record-modal-title" className="min-w-0 truncate text-base font-semibold sm:text-lg">{title}</h2>{headerActions && <button type="button" className="grid size-8 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary sm:hidden" onClick={close} aria-label="Close"><X size={17} /></button>}</div><div className={`flex min-w-0 items-center gap-2 ${headerActions ? "w-full sm:w-auto" : ""}`}>{headerActions}<button type="button" className={`grid size-8 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary ${headerActions ? "hidden sm:grid" : ""}`} onClick={close} aria-label="Close"><X size={17} /></button></div></header>
    <div ref={contentRef} data-record-modal-content className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 [scrollbar-color:var(--brand-primary)_rgb(243_128_34_/.1)] [scrollbar-width:thin] sm:p-6">{children(firstFieldRef)}</div>
    <footer className="flex min-h-12 shrink-0 items-center justify-end gap-2 border-t border-border px-3 py-2 sm:px-6"><button type="button" className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-muted hover:border-brand-primary hover:text-brand-primary" onClick={close}>Cancel</button><button type="submit" className="inline-flex h-8 items-center justify-center rounded-lg bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-50" disabled={saveDisabled}>Save</button></footer>
  </form>}</Modal>;
}
