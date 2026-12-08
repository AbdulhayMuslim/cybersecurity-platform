"use client";

import AppButton from "@/components/shared/AppButton";

import { Pencil, Trash2 } from "lucide-react";

export default function RecordActions({ record, label, onEdit, onDelete, vertical = false }) {
  return <div className={`flex items-center gap-1 ${vertical ? "flex-col" : ""}`}>
    <AppButton type="button" className={`grid shrink-0 place-items-center rounded-xl border border-border text-brand-primary transition-colors duration-200 hover:border-brand-primary hover:bg-brand-primary/10 focus-visible:border-brand-primary dark:text-orange-300 ${vertical ? "size-10" : "size-9"}`} onClick={() => onEdit(record)} aria-label={`Edit ${label}`}><Pencil size={16} /></AppButton>
    <AppButton type="button" className={`grid shrink-0 place-items-center rounded-xl border border-red-500/25 text-red-500 transition-colors duration-200 hover:border-red-500 hover:bg-red-500/10 focus-visible:border-red-500 dark:border-red-500/50 dark:hover:text-red-400 ${vertical ? "size-10" : "size-9"}`} onClick={() => onDelete(record)} aria-label={`Delete ${label}`}><Trash2 size={16} /></AppButton>
  </div>;
}
