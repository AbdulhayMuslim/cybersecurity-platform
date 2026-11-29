import { BadgeCheck, BookOpen, Eye, Fingerprint, Network, ShieldCheck } from "lucide-react";
import { shell } from "./shared";

const steps = [
  { icon: Eye, title: "Spot", text: "Learn the warning signs.", accent: "#f38022" },
  { icon: Fingerprint, title: "Protect", text: "Secure your identity.", accent: "#a855f7" },
  { icon: Network, title: "Connect", text: "Use networks safely.", accent: "#1e5aa8" },
  { icon: BadgeCheck, title: "Practice", text: "Build lasting habits.", accent: "#22a06b" },
];

export default function TrainingSection() {
  return <section id="training" className={shell}>
    <div className="mx-auto max-w-7xl">
      <div className="grid items-end gap-8 text-center lg:grid-cols-[1.1fr_.9fr] lg:text-left"><div className="flex flex-col items-center lg:items-start"><span className="inline-flex items-center gap-2 rounded-full bg-brand-primary/10 px-4 py-2 text-sm font-semibold text-brand-primary"><BookOpen size={16} />How training works</span><h2 className="mt-6 max-w-3xl font-display text-[clamp(2.2rem,5vw,4.75rem)] font-semibold leading-[.98] tracking-[-.06em] text-foreground sm:text-[clamp(2.8rem,5vw,4.75rem)]">From awareness to confident action.</h2></div><p className="mx-auto max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7 lg:mx-0">Four focused stages make security easier to understand, remember, and use when it matters.</p></div>
      <ol className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-4">{steps.map(({ icon: Icon, title, text, accent }, index) => <li key={title} className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-border bg-surface p-4 shadow-[0_12px_35px_rgba(15,23,42,.05)] transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-6" style={{ "--step": accent }}><span className="grid size-11 place-items-center rounded-2xl bg-(--step) text-white shadow-lg sm:size-14"><Icon size={20} className="sm:size-6" /></span><p className="mt-3 text-sm font-semibold text-muted sm:mt-8">Step {index + 1}</p><h3 className="mt-0 font-display text-2xl font-semibold text-foreground">{title}</h3><p className="mt-1 text-sm leading-6 text-muted sm:mt-3 sm:leading-7">{text}</p><div className="mt-auto flex items-center gap-2 border-t border-border pt-3 text-xs font-medium text-foreground sm:pt-5"><ShieldCheck size={15} style={{ color: accent }} />Practical and focused</div></li>)}</ol>
      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 text-center sm:flex-row sm:text-left"><p className="text-sm text-muted"><strong className="text-foreground">No technical background needed.</strong> Start with what you already know.</p><a href="/login" className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background">Begin your first lesson</a></div>
    </div>
  </section>;
}
