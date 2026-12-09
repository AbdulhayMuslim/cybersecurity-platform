"use client";

import AppButton from "@/components/shared/AppButton";


import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { KeyRound, ShieldCheck, X } from "lucide-react";
import { PageHeading } from "@/components/student/LearningUI";
import { authApi } from "@/services/api";
import { useRouter } from "next/navigation";
import PasswordInput from "@/components/shared/PasswordInput";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import usePopupTransition from "@/components/shared/usePopupTransition";
import { useProfileDetails } from "@/data/profileDetails";

export function PasswordSettings({ breadcrumbHref = "/dashboard", breadcrumbLabel = "Dashboard", email = "", previewOnly = false }) {
  const [modal, setModal] = useState(null);

  useEffect(() => {
    if (!modal) return undefined;
    return lockPageScroll();
  }, [modal]);

  return <div className="space-y-4 lg:space-y-6">
    <PageHeading items={[{ label: breadcrumbLabel, href: breadcrumbHref }, { label: "Settings" }]} />
    {previewOnly ? <div className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted sm:p-6"><h2 className="font-display text-lg font-bold text-foreground">Account access</h2><p className="mt-2">Password changes and reset links will be available when administrator accounts are connected.</p><p className="mt-3 break-all font-semibold text-foreground">{email}</p></div> : <div className="grid gap-4 md:grid-cols-2"><PasswordAction icon={ShieldCheck} title="Change password" description="Update your current password with a new one." action="Change" onClick={() => setModal("change")} /><PasswordAction icon={KeyRound} title="Reset password" description="Send a secure reset link to your email." action="Reset" onClick={() => setModal("reset")} /></div>}
    {modal ? <PasswordModal type={modal} email={email} onClose={() => setModal(null)} /> : null}
  </div>;
}

function PasswordAction({ icon: Icon, title, description, action, onClick }) {
  return <article className="flex min-h-52 flex-col rounded-2xl border border-border bg-foreground/[.025] p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-500/15 text-orange-500"><Icon size={21} /></span><h2 className="mt-5 font-display text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{description}</p><AppButton type="button" onClick={onClick} className="mt-5 inline-flex min-h-10 self-start items-center justify-center rounded-xl border border-border bg-foreground/[.04] px-6 text-sm font-semibold text-muted transition hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary">{action}</AppButton></article>;
}

function PasswordModal({ type, email, onClose }) {
  const change = type === "change";
  const { closing, close: closeWithTransition } = usePopupTransition(onClose);
  const close = () => closeWithTransition();
  useEffect(() => {
    const handleKeyDown = (event) => event.key === "Escape" && closeWithTransition();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeWithTransition]);
  return createPortal(<div className={`fixed inset-0 z-[9999] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm motion-reduce:![animation-duration:1ms] sm:p-4 ${closing ? "animate-[admin-backdrop-out_.2s_ease-in_both]" : "animate-[admin-backdrop-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
    <section className={`my-auto max-h-[calc(100svh-1.5rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl motion-reduce:![animation-duration:1ms] sm:rounded-2xl ${closing ? "animate-[admin-panel-out_.2s_ease-in_both]" : "animate-[admin-panel-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`} role="dialog" aria-modal="true" aria-labelledby="password-modal-title">
      <header className="flex items-center gap-3 border-b border-border px-5 py-4 sm:px-7"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-500/15 text-orange-500">{change ? <ShieldCheck size={22} /> : <KeyRound size={22} />}</span><h2 id="password-modal-title" className="min-w-0 flex-1 font-display text-lg font-bold sm:text-xl">{change ? "Change password" : "Reset password"}</h2><AppButton type="button" onClick={close} aria-label="Close dialog" className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-muted transition hover:border-brand-primary hover:text-brand-primary"><X size={20} /></AppButton></header>
      {change ? <ChangePasswordForm onClose={close} /> : <ResetPasswordForm email={email} onClose={close} />}
    </section>
  </div>, document.body);
}

function ChangePasswordForm({ onClose }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    if (fields.get("modal-new-password") !== fields.get("modal-confirm-password")) { setError("Passwords do not match."); return; }
    setBusy(true);
    try { await authApi.changePassword({ currentPassword: fields.get("modal-current-password"), password: fields.get("modal-new-password") }); router.push("/login"); }
    catch (caught) { setError(caught.message); }
    finally { setBusy(false); }
  };
  return <form className="grid gap-4 p-5 sm:p-7" onSubmit={submit} aria-busy={busy}><PasswordField id="modal-current-password" label="Current password" autoComplete="current-password" /><PasswordField id="modal-new-password" label="New password" minLength="8" autoComplete="new-password" /><PasswordField id="modal-confirm-password" label="Repeat the new password" minLength="8" autoComplete="new-password" />{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<ModalActions onClose={onClose} submit="Save profile" busy={busy} busyLabel="Saving..." /></form>;
}

function ResetPasswordForm({ email, onClose }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); if (busy || sent || !email) return; setBusy(true); setError(""); try { await authApi.requestReset({ email }); setSent(true); } catch (caught) { setError(caught.message); } finally { setBusy(false); } };
  return <form onSubmit={submit} aria-busy={busy} className="p-5 sm:p-7"><div className="rounded-2xl border border-border bg-foreground/[.035] p-5"><p className="text-sm leading-6 text-muted">Send a secure password reset link to your email.</p><p className="mt-4 font-bold">{email || "Loading your email..."}</p></div>{sent && <p role="status" className="mt-4 rounded-xl bg-[#25D366]/10 px-3.5 py-3 text-center text-sm font-semibold text-[#168e40] dark:text-[#25D366]">If this account exists, a reset link has been requested.</p>}{error && <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}<div className="mt-5">{sent ? <div className="flex justify-end border-t border-border pt-4"><AppButton type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border bg-foreground/[.04] px-4 text-sm font-semibold text-muted transition hover:border-brand-primary hover:text-brand-primary">Done</AppButton></div> : <ModalActions onClose={onClose} submit="Reset password" busy={busy} disabled={!email} busyLabel="Sending reset link..." />}</div></form>;
}

function PasswordField({ id, label, ...props }) { return <label className="grid gap-2 text-sm font-bold" htmlFor={id}>{label}<PasswordInput id={id} name={id} {...props} required /></label>; }
function ModalActions({ onClose, submit, busy, disabled, busyLabel }) { return <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 min-[400px]:flex-row min-[400px]:justify-end"><AppButton type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border bg-foreground/[.04] px-4 text-sm font-semibold text-muted transition hover:border-brand-primary hover:text-brand-primary">Cancel</AppButton><AppButton type="submit" disabled={busy || disabled} className="min-h-11 rounded-xl bg-brand-primary px-5 text-sm font-semibold text-brand-contrast dark:text-[#f5f5f5] transition hover:-translate-y-0.5 hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50">{busy ? busyLabel : submit}</AppButton></div>; }
export default function StudentSettingsPage() {
  const profile = useProfileDetails();
  return <PasswordSettings email={profile.email} />;
}
