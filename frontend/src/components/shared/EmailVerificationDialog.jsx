"use client";

import { CircleCheck, Mail, RefreshCw } from "lucide-react";
import Modal from "@/components/shared/Modal";

export default function EmailVerificationDialog({ mode, email, sent, resending, error, message, onDone, onResend }) {
  const signup = mode === "signup";
  return <Modal onClose={onDone} titleId="email-verification-title" descriptionId="email-verification-description" panelClassName="max-w-md text-center">
    {() => <>
      <div className="mx-auto grid size-16 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><Mail size={30} /></div>
      <h2 id="email-verification-title" className="mt-5 font-display text-2xl font-bold">Check your email</h2>
      <p id="email-verification-description" className="mt-3 text-sm leading-6 text-muted">{sent ? "We sent a verification link to" : "Your account needs email verification. Check your inbox for a link sent to"}</p>
      <p className="mt-3 break-all rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground">{email}</p>
      <p className="mt-4 text-sm leading-6 text-muted">Open the link within one hour to verify your email. Then return to sign in.</p>
      {message && <p role="status" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-brand-secondary/10 px-4 py-3 text-sm font-medium text-brand-secondary"><CircleCheck size={17} />{message}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
        <button type="button" disabled={resending} onClick={onResend} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground hover:border-brand-primary focus:border-brand-primary disabled:opacity-50"><RefreshCw size={16} />{resending ? "Sending…" : "Resend link"}</button>
        <button type="button" onClick={onDone} className="min-h-11 rounded-xl bg-brand-primary px-8 text-sm font-semibold text-white hover:bg-brand-primary-hover focus:bg-brand-primary-hover">{signup ? "Done" : "Close"}</button>
      </div>
    </>}
  </Modal>;
}
