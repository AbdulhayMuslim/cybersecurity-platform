"use client";

import AppButton from "@/components/shared/AppButton";

import { useState } from "react";
import { ArrowRight, CircleCheck, Clock3, Mail, Send, X } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { requestProfileVerification } from "@/data/profileDetails";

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
    <p className="mt-2 break-all text-xs font-normal leading-5 text-muted">{pending ? profile.pendingEmail : "Email not verified"} <span aria-hidden="true">·</span> <AppButton type="button" disabled={dirty} onClick={() => { setSent(false); setError(""); setOpen(true); }} className="font-semibold text-brand-primary transition-colors duration-300 hover:text-brand-primary-hover hover:underline focus:underline disabled:cursor-not-allowed disabled:opacity-50">Verify</AppButton></p>
    {open && <Modal onClose={() => setOpen(false)} titleId="verify-email-title">{(close) => <>
      <div className="relative flex flex-col items-center text-center">
        <AppButton type="button" onClick={close} aria-label="Close verification dialog" className="absolute right-0 top-0 grid size-9 place-items-center rounded-lg border border-border text-muted transition-colors duration-300 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-foreground focus:border-brand-primary"><X size={18} /></AppButton>
        <span className={`grid size-16 place-items-center rounded-xl ${sent ? "bg-[#25D366]/10 text-[#1b9c4b] dark:text-[#25D366]" : "bg-brand-primary/10 text-brand-primary"}`}>{sent ? <CircleCheck size={30} strokeWidth={1.8} /> : <Mail size={30} strokeWidth={1.8} />}</span>
        <h2 id="verify-email-title" className="mt-4 font-display text-2xl font-bold text-[#333333] dark:text-foreground">{sent ? "Check your inbox" : "Verify your email"}</h2>
      </div>
      <p className="mt-3 text-center text-sm leading-6 text-muted">{sent ? "We sent a verification link to the address below." : "We’ll send a secure link to confirm this email address."}</p>
      <div className="mt-5 flex min-w-0 items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3.5 text-center"><Mail size={19} className="shrink-0 text-brand-primary" /><span className="min-w-0 break-all text-sm font-semibold text-foreground">{profile.pendingEmail || profile.email}</span></div>
      <div className="mt-4 flex items-center justify-center gap-2.5 text-center text-xs leading-5 text-muted"><Clock3 size={16} className="shrink-0" /><span>{sent ? "Open the link in your inbox within one hour to complete verification." : "The link expires after one hour. You can request another if needed."}</span></div>
      {sent && <p role="status" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#25D366]/10 px-3.5 py-3 text-center text-sm font-semibold text-[#168e40] dark:text-[#25D366]"><CircleCheck size={18} /> Verification link sent</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-3.5 py-3 text-center text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-center">
        <AppButton type="button" onClick={close} className="min-h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-brand-primary hover:bg-brand-primary/10 focus:border-brand-primary">{sent ? "Done" : "Cancel"}</AppButton>
        {!sent && <AppButton type="button" onClick={send} disabled={sending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-primary-hover focus:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60">{sending ? "Sending…" : "Send verification link"}{sending ? <Send size={16} /> : <ArrowRight size={17} />}</AppButton>}
      </div>
    </>}</Modal>}
  </>;
}
