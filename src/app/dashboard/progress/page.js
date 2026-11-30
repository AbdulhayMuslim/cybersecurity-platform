import { TrendingUp } from "lucide-react";

export default function ProgressPage() {
  return <section className="rounded-3xl border border-border bg-surface p-8 sm:p-12"><span className="grid size-12 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><TrendingUp size={23} /></span><p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-brand-secondary">Learning insights</p><h1 className="mt-2 font-display text-3xl font-bold">Your progress</h1><p className="mt-3 max-w-2xl text-base leading-7 text-muted">Detailed course completion, quiz scores, learning time, and activity history will be shown here.</p></section>;
}
