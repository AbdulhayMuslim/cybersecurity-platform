"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CircleCheck, CircleX, Mail, RotateCcw, Save } from "lucide-react";
import Modal from "@/components/admin/records/Modal";
import { requestProfileVerification } from "@/data/profileDetails";
import { lockPageScroll } from "@/components/shared/lockPageScroll";

export function UnsavedChangesDialog({ open, stay, leave, save, saving = false }) {
  const stayButton = useRef(null);
  const [saveError, setSaveError] = useState("");
  const handleSave = async () => {
    setSaveError("");
    try { const result = await save(); if (result === true) leave(); else setSaveError(typeof result === "string" ? result : "Changes could not be saved."); }
    catch (error) { setSaveError(error.message || "Changes could not be saved."); }
  };
  const stayRef = useRef(stay);
  useEffect(() => { stayRef.current = stay; }, [stay]);
  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const unlock = lockPageScroll();
    stayButton.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); stayRef.current(); }
      if (event.key !== "Tab") return;
      const buttons = stayButton.current?.parentElement?.querySelectorAll("button");
      if (!buttons?.length) return;
      if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); unlock(); previousFocus?.focus?.(); };
  }, [open]);
  if (!open) return null;
  return createPortal(<div className="fixed inset-0 z-[150] isolate grid place-items-center bg-[rgb(9_15_24_/.72)] p-4 backdrop-blur-[10px]" onMouseDown={(event) => { if (event.target === event.currentTarget) stay(); }}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="unsaved-profile-title" aria-describedby="unsaved-profile-description" className="relative z-10 grid w-full max-w-[36rem] justify-items-center rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center text-slate-900 shadow-2xl [font-family:var(--font-poppins)] sm:px-9 sm:py-9 dark:border-[#39465b] dark:bg-[#1d2a3a] dark:text-[#f7f9fd]">
      <span className="grid size-16 place-items-center rounded-xl bg-orange-500/10 text-orange-600 dark:bg-[rgb(217_119_6/.12)] dark:text-[#d97706]"><AlertTriangle size={28} /></span>
      <h2 id="unsaved-profile-title" className="mb-2 mt-5 text-xl font-bold text-[#333333] sm:text-2xl dark:text-[#f7f9fd]">Leave without saving?</h2>
      <p id="unsaved-profile-description" className="m-0 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#b4bfd1]">Your changes have not been saved yet.</p>
      {saveError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
      <div className="mt-7 grid w-full gap-3 sm:grid-cols-3">
        <button ref={stayButton} type="button" disabled={saving} onClick={stay} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition-colors duration-300 hover:border-brand-primary hover:bg-slate-200 focus:border-brand-primary disabled:opacity-50 dark:border-[#39465b] dark:bg-[#29384d] dark:text-[#b4bfd1] dark:hover:bg-[#223044] dark:hover:text-[#f7f9fd]"><CircleX size={17} />Cancel</button>
        <button type="button" disabled={saving} onClick={leave} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-500/50 bg-red-50 px-4 text-sm font-semibold text-red-700 transition-colors duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white focus:border-red-600 disabled:opacity-50 dark:bg-red-600/20 dark:text-red-400"><RotateCcw size={17} />Discard</button>
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-primary-hover focus:bg-brand-primary-hover disabled:opacity-50"><Save size={17} />{saving ? "Saving…" : "Save"}</button>
      </div>
    </section>
  </div>, document.body);
}

export function EmailVerificationStatus({ profile, dirty }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const pending = Boolean(profile.pendingEmail);
  const verified = Boolean(profile.emailVerifiedAt) && !pending;
  const send = async () => {
    setError("");
    try { await requestProfileVerification(); setSent(true); }
    catch (cause) { setError(cause.message); }
  };
  return <><div className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex items-center gap-2 text-muted"><Mail size={17} /> Email verification</span>{verified ? <span className="inline-flex items-center gap-1 font-bold text-[#25D366]"><CircleCheck size={18} /> Verified</span> : <button type="button" disabled={dirty} onClick={() => { setSent(false); setError(""); setOpen(true); }} className="font-bold text-brand-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50">Verify</button>}</div>{open && <Modal onClose={() => setOpen(false)} titleId="verify-email-title">{() => <><h2 id="verify-email-title" className="font-display text-xl font-bold">Verify your email</h2><p className="mt-3 text-sm text-muted">Send a verification link to <strong className="text-foreground">{profile.email}</strong>. Open the link within one hour to finish verification.</p>{sent && <p role="status" className="mt-4 text-sm font-semibold text-[#25D366]">Verification link sent. Check your inbox.</p>}{error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}<div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-xl border border-border px-4 font-semibold">Close</button><button type="button" onClick={send} disabled={sent} className="min-h-11 rounded-xl bg-brand-primary px-4 font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-50">{sent ? "Sent" : "Send verification link"}</button></div></>}</Modal>}</>;
}
