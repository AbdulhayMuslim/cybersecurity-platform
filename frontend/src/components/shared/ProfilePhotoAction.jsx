"use client";

import AppButton from "@/components/shared/AppButton";

import { Camera, Trash2 } from "lucide-react";

export default function ProfilePhotoAction({ action, onClick }) {
  const editing = action === "edit";
  const label = editing ? "Edit profile photo" : "Delete profile photo";
  const Icon = editing ? Camera : Trash2;
  return <AppButton type="button" onClick={onClick} aria-label={label} className={`group absolute -bottom-3 z-20 grid size-11 place-items-center rounded-full border-2 border-surface text-white shadow-md transition-colors duration-300 sm:size-7 ${editing ? "-right-3 bg-brand-primary hover:bg-brand-primary-hover" : "-left-3 bg-red-500 hover:bg-red-600"}`}>
    <Icon className="size-5 sm:size-[13px]" />
    <span aria-hidden="true" className={`pointer-events-none absolute top-[calc(100%+0.5rem)] z-30 translate-y-1 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${editing ? "right-0" : "left-0"}`}>{label}</span>
  </AppButton>;
}
