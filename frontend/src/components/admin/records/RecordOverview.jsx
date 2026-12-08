"use client";

import AppButton from "@/components/shared/AppButton";

import { Pencil, Trash2, X } from "lucide-react";
import Modal from "@/components/shared/Modal";

export default function RecordOverview({ record, kind, onClose, onEdit, onDelete, children, title = record.title, wide = false, contentClassName = "" }) {
  const titleId = `${kind}-overview-title`;
  return <Modal onClose={onClose} titleId={titleId} panelClassName={`flex h-[calc(100dvh-2rem)] !max-h-[calc(100dvh-2rem)] flex-col !overflow-hidden !p-0 ${wide ? "!max-w-5xl" : ""}`}>{(close, closeWithTransition) => <>
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3 sm:px-6">
      <h2 id={titleId} className="min-w-0 font-display text-xl font-bold">{title}</h2>
      <div className="flex shrink-0 items-center gap-1.5">
        {onDelete && <AppButton type="button" onClick={() => onDelete(record)} aria-label={`Delete ${title}`} className="grid size-9 place-items-center rounded-xl border border-red-500/30 text-red-500 hover:border-red-500 hover:bg-red-500/10 dark:border-red-500/65 dark:hover:border-red-500"><Trash2 size={17} /></AppButton>}
        {onEdit && <AppButton type="button" onClick={() => closeWithTransition(() => onEdit(record))} aria-label={`Edit ${title}`} className="grid size-9 place-items-center rounded-xl border border-border text-brand-primary hover:border-brand-primary hover:bg-brand-primary/10"><Pencil size={17} /></AppButton>}
        <AppButton type="button" onClick={close} aria-label={`Close ${kind} overview`} className="grid size-9 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:text-brand-primary"><X size={18} /></AppButton>
      </div>
    </header>
    <div className={`min-h-0 flex-1 touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain p-5 [scrollbar-color:var(--brand-primary)_#f3f5f9] [scrollbar-gutter:stable] [scrollbar-width:thin] dark:[scrollbar-color:var(--brand-primary)_#223044] [&::-webkit-scrollbar]:w-[9px] [&::-webkit-scrollbar-track]:my-[.35rem] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#f3f5f9] dark:[&::-webkit-scrollbar-track]:bg-[#223044] [&::-webkit-scrollbar-thumb]:min-h-12 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-[#f3f5f9] [&::-webkit-scrollbar-thumb]:bg-brand-primary dark:[&::-webkit-scrollbar-thumb]:border-[#223044] hover:[&::-webkit-scrollbar-thumb]:bg-brand-primary-hover sm:p-6 ${contentClassName}`}>{children}</div>
  </>}</Modal>;
}
