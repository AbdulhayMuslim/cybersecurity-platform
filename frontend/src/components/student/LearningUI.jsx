"use client";

import { useEffect, useRef, useState } from "react";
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
  const [visible, setVisible] = useState(true);
  const [truncated, setTruncated] = useState(false);
  const contentRef = useRef(null);
  const viewportRef = useRef(null);
  useEffect(() => {
    let previousY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y < 110 || y < previousY);
      previousY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const content = contentRef.current;
    const viewport = viewportRef.current;
    if (!content || !viewport) return;
    const update = () => setTruncated(content.getBoundingClientRect().width > viewport.getBoundingClientRect().width + 1);
    const observer = new ResizeObserver(update);
    observer.observe(content);
    observer.observe(viewport);
    update();
    return () => observer.disconnect();
  }, []);
  const labels = { Dashboard: "Overview", "Your profile": "Profile", "My courses": "Courses", "Your progress": "Progress" };
  const visibleItems = items.map((item) => ({ ...item, label: labels[item.label] || item.label }));
  return <nav aria-label="Breadcrumb" style={{ transform: `translate(-50%, ${visible ? "0" : "calc(-100% - 1rem)"})`, opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none", transition: "transform 700ms cubic-bezier(.4, 0, .2, 1), opacity 700ms cubic-bezier(.4, 0, .2, 1)", willChange: "transform, opacity" }} className="dashboard-breadcrumb fixed left-1/2 top-4 z-40 w-max max-w-[calc(100vw-2rem)] rounded-full border border-brand-primary bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm"><span ref={viewportRef} className={`relative flex min-w-0 max-w-full items-center overflow-hidden whitespace-nowrap ${truncated ? "justify-end pl-5" : "justify-center"}`}>
    {truncated ? <span aria-hidden="true" className="absolute left-0 z-10 bg-brand-primary pr-1">…</span> : null}
    <span ref={contentRef} className="flex w-max shrink-0 items-center gap-1.5">{visibleItems.map((item, index) => <span key={`${item.label}-${index}`} className="flex shrink-0 items-center gap-1.5">{index > 0 ? <span aria-hidden="true">/</span> : null}{item.href ? <Link href={item.href} className="transition-colors hover:text-white/75">{item.label}</Link> : <span className={index === visibleItems.length - 1 ? "text-white" : undefined}>{item.label}</span>}</span>)}</span>
  </span></nav>;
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

export function PageHeading({ title, items }) {
  return (
    <header className="dashboard-breadcrumb-wrap">
      <Breadcrumbs items={items ?? [{ label: "Dashboard", href: "/dashboard" }, { label: title }]} />
    </header>
  );
}

export function CompletionMark() {
  return <span className="grid size-7 place-items-center rounded-full bg-brand-secondary text-white dark:text-brand-contrast"><Check size={15} strokeWidth={3} /></span>;
}
