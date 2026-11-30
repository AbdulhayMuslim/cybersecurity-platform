import { UserRound } from "lucide-react";

export default function ProfilePage() {
  return <section className="rounded-3xl border border-border bg-surface p-8 sm:p-12"><span className="grid size-12 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><UserRound size={23} /></span><p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-brand-primary">Account</p><h1 className="mt-2 font-display text-3xl font-bold">Your profile</h1><p className="mt-3 max-w-2xl text-base leading-7 text-muted">Profile details, account settings, and password controls will be available here.</p></section>;
}
