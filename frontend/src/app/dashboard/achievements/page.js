import { Award } from "lucide-react";

export default function AchievementsPage() {
  return <section className="rounded-3xl border border-border bg-surface p-8 sm:p-12"><span className="grid size-12 place-items-center rounded-xl bg-violet-500/10 text-violet-500"><Award size={23} /></span><p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-violet-500">Milestones</p><h1 className="mt-2 font-display text-3xl font-bold">Achievements</h1><p className="mt-3 max-w-2xl text-base leading-7 text-muted">Badges, streak rewards, and completed learning milestones will be collected here.</p></section>;
}
