"use client";

import { Pencil, Trash2, X } from "lucide-react";
import Modal from "./Modal";

export default function RecordOverview({ record, kind, onClose, onEdit, onDelete, children }) {
  const titleId = `${kind}-overview-title`;
  return <Modal onClose={onClose} titleId={titleId} panelClassName="flex h-[calc(100dvh-2rem)] !max-h-[calc(100dvh-2rem)] flex-col !overflow-hidden !p-0">{(close, closeWithTransition) => <>
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3 sm:px-6">
      <h2 id={titleId} className="min-w-0 font-display text-xl font-bold">{record.title}</h2>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" onClick={() => onDelete(record)} aria-label={`Delete ${record.title}`} className="grid size-9 place-items-center rounded-xl border border-red-500/30 text-red-500 hover:border-red-500 hover:bg-red-500/10 dark:border-red-500/65 dark:hover:border-red-500"><Trash2 size={17} /></button>
        <button type="button" onClick={() => closeWithTransition(() => onEdit(record))} aria-label={`Edit ${record.title}`} className="grid size-9 place-items-center rounded-xl border border-border text-brand-primary hover:border-brand-primary hover:bg-brand-primary/10"><Pencil size={17} /></button>
        <button type="button" onClick={close} aria-label={`Close ${kind} overview`} className="grid size-9 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:text-brand-primary"><X size={18} /></button>
      </div>
    </header>
    <div className="admin-overview-scrollbar min-h-0 flex-1 touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain p-5 [scrollbar-gutter:stable] sm:p-6">{children}</div>
  </>}</Modal>;
}
