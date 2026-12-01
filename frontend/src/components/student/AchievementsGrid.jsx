import { achievements } from "@/data/studentLearning";
import { LockKeyhole } from "lucide-react";
import { iconMap, PageHeading, ProgressBar } from "./LearningUI";

const iconColors = {
  footprints: "bg-orange-500",
  zap: "bg-violet-500",
  brain: "bg-violet-500",
  flame: "bg-orange-500",
  "shield-check": "bg-brand-secondary",
  "scan-search": "bg-violet-500",
  globe: "bg-brand-secondary",
  trophy: "bg-amber-500",
};

export default function AchievementsGrid() {
  return <div className="space-y-4 lg:space-y-6"><PageHeading title="Achievements" />
    <section><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{achievements.map((item) => { const Icon = iconMap[item.icon]; const locked = !item.unlocked; const completed = item.progress >= 100; return <article key={item.id} className={`rounded-3xl border p-5 ${locked ? "border-border bg-foreground/[.025]" : "border-border bg-surface"}`}><div className="flex items-center justify-between"><span className={`grid size-10 place-items-center rounded-xl text-white ${locked ? "bg-foreground/10 text-muted" : iconColors[item.icon]}`}><Icon size={20} /></span>{locked ? <LockKeyhole size={18} className="text-muted" /> : <span className={`rounded-full px-3 py-1 text-xs font-bold ${completed ? "bg-brand-secondary/10 text-brand-secondary" : "bg-brand-primary/10 text-brand-primary"}`}>{completed ? "Completed" : "In progress"}</span>}</div><h3 className={`mt-5 font-display text-lg font-bold ${locked ? "text-muted" : ""}`}>{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>{locked ? null : <div className="mt-4"><ProgressBar value={item.progress || 0} color={completed ? "bg-brand-secondary" : "bg-brand-primary"} /><p className="mt-2 text-xs font-semibold text-muted">{completed ? "100% complete" : `${item.progress || 0}% complete`}</p>{completed && item.date ? <p className="mt-2 text-xs font-semibold text-muted">Earned {item.date}</p> : null}</div>}</article>; })}</div></section>
  </div>;
}
