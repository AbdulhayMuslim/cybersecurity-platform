import { BookOpen } from "lucide-react";

export default function LessonsPage() {
  return <Placeholder icon={BookOpen} eyebrow="Learning library" title="My lessons" description="Your assigned courses and lessons will live here. Course cards and lesson filters are the next part of the dashboard build." />;
}

function Placeholder({ icon: Icon, eyebrow, title, description }) {
  return <section className="rounded-3xl border border-border bg-surface p-8 sm:p-12"><span className="grid size-12 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><Icon size={23} /></span><p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-brand-primary">{eyebrow}</p><h1 className="mt-2 font-display text-3xl font-bold">{title}</h1><p className="mt-3 max-w-2xl text-base leading-7 text-muted">{description}</p></section>;
}
