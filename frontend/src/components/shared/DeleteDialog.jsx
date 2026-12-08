"use client";

import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { ModalButton, ModalCloseButton } from "@/components/shared/ModalControls";

export default function DeleteDialog({ onClose, onConfirm, title = "Delete this item?", description = "This action cannot be undone.", requirePassword = false }) {
  const cancelRef = useRef(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const confirm = async (event, closeWithTransition) => {
    event.preventDefault();
    if (!requirePassword) { closeWithTransition(onConfirm); return; }
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try { await onConfirm(password); closeWithTransition(); }
    catch (caught) { setError(caught.message || "Could not delete your account."); setSubmitting(false); }
  };
  return <Modal onClose={onClose} initialRef={cancelRef} alert titleId="admin-delete-title">{(close, closeWithTransition) => <form onSubmit={(event) => confirm(event, closeWithTransition)}><div className="relative flex flex-col items-center text-center"><ModalCloseButton label="Cancel deletion" onClick={close} /><span className="mb-4 grid size-14 place-items-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 shadow-[0_8px_20px_rgb(239_68_68_/.1)] sm:mb-5 sm:size-16 dark:border-red-400/60 dark:bg-red-500/25 dark:text-red-400 dark:shadow-[0_8px_24px_rgb(239_68_68_/.18)]"><Trash2 size={26} strokeWidth={1.65} /></span><h2 id="admin-delete-title" className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2><p className="mt-3 max-w-xs text-[.8125rem] leading-7 text-muted">{description}</p></div>{requirePassword && <div className="mt-6"><label htmlFor="delete-account-password" className="block text-sm font-semibold">Your password</label><input id="delete-account-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background px-4 text-foreground focus:border-red-500 focus:outline-none" />{error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}</div>}<div className="mt-6 grid grid-cols-2 gap-3"><ModalButton ref={cancelRef} onClick={close}>Cancel</ModalButton><ModalButton variant="danger" type="submit" disabled={submitting}><Trash2 size={15} />{submitting ? "Deleting…" : "Delete"}</ModalButton></div></form>}</Modal>;
}
