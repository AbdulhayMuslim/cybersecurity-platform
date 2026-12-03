"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Activity, FileText, PieChart, TrendingUp } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });
const chartBase = { chart: { toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "var(--font-inter), sans-serif", foreColor: "#d0d3d8" }, dataLabels: { enabled: false }, tooltip: { theme: "dark" }, grid: { borderColor: "rgba(255,255,255,.08)", strokeDashArray: 4 } };

function useDarkMode() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("themechange", onChange);
      return () => window.removeEventListener("themechange", onChange);
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

export default function AdminOverviewCharts() {
  const dark = useDarkMode();
  const areaOptions = { ...chartBase, colors: ["#f38022"], stroke: { curve: "smooth", width: 3 }, fill: { type: "gradient", gradient: { opacityFrom: .45, opacityTo: .03, stops: [0, 90, 100] } }, markers: { size: 4, colors: ["#f38022"], strokeColors: dark ? "#343840" : "#ffffff", strokeWidth: 3 }, xaxis: { categories: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"] }, yaxis: { min: 0, max: 100, tickAmount: 4 } };
  const donutOptions = { ...chartBase, colors: ["#10b981", "#64748b"], labels: ["Published", "Draft"], legend: { position: "bottom", offsetY: 10, itemMargin: { horizontal: 8, vertical: 4 }, markers: { offsetX: -6 }, labels: { colors: "#d0d3d8" } }, plotOptions: { pie: { donut: { size: "72%" } } } };
  return <section className="grid gap-4 xl:grid-cols-4">
    <Card className="xl:col-span-3" title="Weekly learner momentum" icon={Activity}><div className="flex items-center justify-between"><p className="text-xs text-muted">Lesson completions across the platform</p><span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500"><TrendingUp size={14} />12.6%</span></div><Chart type="area" height={265} options={areaOptions} series={[{ name: "Completions", data: [67, 93, 42, 61, 48, 76, 88] }]} /></Card>
    <Card className="xl:col-span-1" title="Needs attention" icon={FileText}><div className="space-y-3"><QueueItem label="Courses in draft" value="2" /><QueueItem label="Content in draft" value="2" /><QueueItem label="Draft quizzes" value="1" /></div><Link href="/admin/content" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline">View content</Link></Card>
  </section>;
}

export function ContentStatusCard() {
  return <Card title="Content status" icon={PieChart}><div className="flex flex-col items-center"><RoundedDonut published={3} draft={2} /><div className="mt-2 flex items-center gap-4 text-sm text-muted"><LegendDot color="bg-emerald-500" label="Published" /><LegendDot color="bg-slate-500" label="Draft" /></div></div></Card>;
}

function RoundedDonut({ published, draft }) { const total = published + draft; const publishedPercent = (published / total) * 100; return <div className="relative grid size-56 place-items-center text-emerald-500"><svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 224 224" aria-label="Content status chart" role="img"><circle cx="112" cy="112" r="76" fill="none" stroke="#64748b" strokeWidth="12" /><circle cx="112" cy="112" r="76" fill="none" stroke="#10b981" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${publishedPercent} ${100 - publishedPercent}`} pathLength="100" /></svg></div>; }
function LegendDot({ color, label }) { return <span className="inline-flex items-center gap-2"><span className={`size-3 rounded-full ${color}`} />{label}</span>; }

function Card({ className = "", title, icon: Icon, children }) { return <article className={`overflow-hidden rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_45px_rgb(10_15_25_/.16)] sm:p-6 ${className}`}><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary">{Icon ? <Icon size={19} /> : null}</div><h2 className="font-display text-xl font-bold">{title}</h2></div><div className="mt-4">{children}</div></article>; }
function QueueItem({ label, value }) { return <div className="flex items-center justify-between rounded-xl bg-background p-3.5"><span className="text-sm text-muted">{label}</span><span className="grid size-7 place-items-center rounded-full bg-violet-500/10 text-sm font-bold text-violet-500">{value}</span></div>; }
