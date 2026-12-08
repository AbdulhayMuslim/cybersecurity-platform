"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ArrowRight, CircleCheck, CircleX, Clock3, Mail, RotateCcw, Save, Send, X } from "lucide-react";
import Modal from "@/components/admin/records/Modal";
import { requestProfileVerification } from "@/data/profileDetails";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import usePopupTransition from "@/components/shared/usePopupTransition";
import { popupBackdropMotion, popupPanelMotion } from "@/components/shared/dashboardMotion";

export function UnsavedChangesDialog({ open, stay, leave, save, saving = false }) {
  return open ? <UnsavedChangesDialogContent stay={stay} leave={leave} save={save} saving={saving} /> : null;
}

function UnsavedChangesDialogContent({ stay, leave, save, saving }) {
  const stayButton = useRef(null);
  const [saveError, setSaveError] = useState("");
  const { closing, close } = usePopupTransition(() => {});
  const handleSave = async () => {
    setSaveError("");
    try { const result = await save(); if (result === true) close(leave); else setSaveError(typeof result === "string" ? result : "Changes could not be saved."); }
    catch (error) { setSaveError(error.message || "Changes could not be saved."); }
  };
  useEffect(() => {
    const previousFocus = document.activeElement;
    const unlock = lockPageScroll();
    stayButton.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); close(stay); }
      if (event.key !== "Tab") return;
      const buttons = stayButton.current?.parentElement?.querySelectorAll("button");
      if (!buttons?.length) return;
      if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); unlock(); previousFocus?.focus?.(); };
  }, [close, stay]);
  return createPortal(<div className={`fixed inset-0 z-[150] isolate grid place-items-center bg-[rgb(9_15_24_/.72)] p-4 backdrop-blur-[10px] ${popupBackdropMotion(closing)}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(stay); }}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="unsaved-profile-title" aria-describedby="unsaved-profile-description" className={`relative z-10 grid w-full max-w-[36rem] justify-items-center rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center text-slate-900 shadow-2xl [font-family:var(--font-poppins)] sm:px-9 sm:py-9 dark:border-[#39465b] dark:bg-[#1d2a3a] dark:text-[#f7f9fd] ${popupPanelMotion(closing)}`}>
      <span className="grid size-16 place-items-center rounded-xl bg-orange-500/10 text-orange-600 dark:bg-[rgb(217_119_6/.12)] dark:text-[#d97706]"><AlertTriangle size={28} /></span>
      <h2 id="unsaved-profile-title" className="mb-2 mt-5 text-xl font-bold text-[#333333] sm:text-2xl dark:text-[#f7f9fd]">Leave without saving?</h2>
      <p id="unsaved-profile-description" className="m-0 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#b4bfd1]">Your changes have not been saved yet.</p>
      {saveError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
      <div className="mt-7 grid w-full gap-3 sm:grid-cols-3">
        <button ref={stayButton} type="button" disabled={saving || closing} onClick={() => close(stay)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition-colors duration-300 hover:border-brand-primary hover:bg-slate-200 focus:border-brand-primary disabled:opacity-50 dark:border-[#39465b] dark:bg-[#29384d] dark:text-[#b4bfd1] dark:hover:bg-[#223044] dark:hover:text-[#f7f9fd]"><CircleX size={17} />Cancel</button>
        <button type="button" disabled={saving || closing} onClick={() => close(leave)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-500/50 bg-red-50 px-4 text-sm font-semibold text-red-700 transition-colors duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white focus:border-red-600 disabled:opacity-50 dark:bg-red-600/20 dark:text-red-400"><RotateCcw size={17} />Discard</button>
        <button type="button" disabled={saving || closing} onClick={handleSave} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-primary-hover focus:bg-brand-primary-hover disabled:opacity-50"><Save size={17} />{saving ? "Saving…" : "Save"}</button>
      </div>
    </section>
  </div>, document.body);
}

export function EmailVerificationStatus({ profile }) {
  const verified = Boolean(profile.emailVerifiedAt) && !profile.pendingEmail;
  return <div className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex items-center gap-2 text-muted"><Mail size={17} /> Email verification</span><span className={`inline-flex items-center gap-1 font-bold ${verified ? "text-[#25D366]" : "text-brand-primary"}`}>{verified && <CircleCheck size={18} />}{verified ? "Verified" : "Not verified"}</span></div>;
}

export function EmailVerificationPrompt({ profile, dirty }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const pending = Boolean(profile.pendingEmail);
  const verified = Boolean(profile.emailVerifiedAt) && !pending;
  const send = async () => {
    setError("");
    setSending(true);
    try { await requestProfileVerification(); setSent(true); }
    catch (cause) { setError(cause.message); }
    finally { setSending(false); }
  };
  if (verified) return null;
  return <>
    <p className="mt-2 break-all text-xs font-normal leading-5 text-muted">{pending ? profile.pendingEmail : "Email not verified"} <span aria-hidden="true">·</span> <button type="button" disabled={dirty} onClick={() => { setSent(false); setError(""); setOpen(true); }} className="font-semibold text-brand-primary transition-colors duration-300 hover:text-brand-primary-hover hover:underline focus:underline disabled:cursor-not-allowed disabled:opacity-50">Verify</button></p>
    {open && <Modal onClose={() => setOpen(false)} titleId="verify-email-title">{(close) => <>
      <div className="relative flex flex-col items-center text-center">
        <button type="button" onClick={close} aria-label="Close verification dialog" className="absolute right-0 top-0 grid size-9 place-items-center rounded-lg border border-border text-muted transition-colors duration-300 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-foreground focus:border-brand-primary"><X size={18} /></button>
        <span className={`grid size-16 place-items-center rounded-xl ${sent ? "bg-[#25D366]/10 text-[#1b9c4b] dark:text-[#25D366]" : "bg-brand-primary/10 text-brand-primary"}`}>{sent ? <CircleCheck size={30} strokeWidth={1.8} /> : <Mail size={30} strokeWidth={1.8} />}</span>
        <h2 id="verify-email-title" className="mt-4 font-display text-2xl font-bold text-[#333333] dark:text-foreground">{sent ? "Check your inbox" : "Verify your email"}</h2>
      </div>
      <p className="mt-3 text-center text-sm leading-6 text-muted">{sent ? "We sent a verification link to the address below." : "We’ll send a secure link to confirm this email address."}</p>
      <div className="mt-5 flex min-w-0 items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3.5 text-center"><Mail size={19} className="shrink-0 text-brand-primary" /><span className="min-w-0 break-all text-sm font-semibold text-foreground">{profile.pendingEmail || profile.email}</span></div>
      <div className="mt-4 flex items-center justify-center gap-2.5 text-center text-xs leading-5 text-muted"><Clock3 size={16} className="shrink-0" /><span>{sent ? "Open the link in your inbox within one hour to complete verification." : "The link expires after one hour. You can request another if needed."}</span></div>
      {sent && <p role="status" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#25D366]/10 px-3.5 py-3 text-center text-sm font-semibold text-[#168e40] dark:text-[#25D366]"><CircleCheck size={18} /> Verification link sent</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-3.5 py-3 text-center text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-center">
        <button type="button" onClick={close} className="min-h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-brand-primary hover:bg-brand-primary/10 focus:border-brand-primary">{sent ? "Done" : "Cancel"}</button>
        {!sent && <button type="button" onClick={send} disabled={sending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-primary-hover focus:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60">{sending ? "Sending…" : "Send verification link"}{sending ? <Send size={16} /> : <ArrowRight size={17} />}</button>}
      </div>
    </>}</Modal>}
  </>;
}
