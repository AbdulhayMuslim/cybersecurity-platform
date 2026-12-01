import {
  Brain,
  Check,
  Fingerprint,
  Flame,
  Footprints,
  Globe2,
  LockKeyhole,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "next/link";

export const iconMap = {
  brain: Brain,
  fingerprint: Fingerprint,
  flame: Flame,
  footprints: Footprints,
  globe: Globe2,
  lock: LockKeyhole,
  "scan-search": ScanSearch,
  "shield-alert": ShieldAlert,
  "shield-check": ShieldCheck,
  target: Target,
  trophy: Trophy,
  zap: Zap,
};

export const courseColor = {
  blue: { solid: "bg-brand-primary", soft: "bg-brand-primary/10 text-brand-primary", bar: "bg-brand-primary" },
  violet: { solid: "bg-violet-500", soft: "bg-violet-500/10 text-violet-500", bar: "bg-violet-500" },
  green: { solid: "bg-brand-secondary", soft: "bg-brand-secondary/10 text-brand-secondary", bar: "bg-brand-secondary" },
  orange: { solid: "bg-orange-500", soft: "bg-orange-500/10 text-orange-500", bar: "bg-orange-500" },
  red: { solid: "bg-red-500", soft: "bg-red-500/10 text-red-500", bar: "bg-red-500" },
};

export function Breadcrumbs({ items }) {
  const labels = { Dashboard: "Overview", "Your profile": "Profile", "My courses": "Courses", "Your progress": "Progress" };
  const visibleItems = items.map((item) => ({ ...item, label: labels[item.label] || item.label }));
  return <nav aria-label="Breadcrumb" className="dashboard-breadcrumb flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">{visibleItems.map((item, index) => <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">{index > 0 ? <span aria-hidden="true">/</span> : null}{item.href ? <Link href={item.href} className="transition-colors hover:text-brand-primary">{item.label}</Link> : <span className={index === visibleItems.length - 1 ? "text-foreground" : undefined}>{item.label}</span>}</span>)}</nav>;
}

export function ProgressBar({ value, color = "bg-brand-primary", label }) {
  if (/weekly goal/i.test(label || "")) return null;
  return (
    <div>
      {label ? <div className="mb-2 flex justify-between text-sm"><span className="text-muted">{label}</span><span className="font-semibold">{value}%</span></div> : null}
      <div className="h-2.5 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={value}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function PageHeading({ title }) {
  return (
    <header className="dashboard-breadcrumb-wrap">
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: title }]} />
    </header>
  );
}

export function CompletionMark() {
  return <span className="grid size-7 place-items-center rounded-full bg-brand-secondary text-white dark:text-brand-contrast"><Check size={15} strokeWidth={3} /></span>;
}
