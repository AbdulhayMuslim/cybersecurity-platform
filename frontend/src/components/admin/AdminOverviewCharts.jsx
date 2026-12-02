"use client";

import dynamic from "next/dynamic";
import { Activity, BookOpen, Target, TrendingUp } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });
const chartBase = { chart: { toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "var(--font-inter), sans-serif", foreColor: "#d0d3d8" }, dataLabels: { enabled: false }, tooltip: { theme: "dark" }, grid: { borderColor: "rgba(255,255,255,.08)", strokeDashArray: 4 } };

export default function AdminOverviewCharts() {
  const areaOptions = { ...chartBase, colors: ["#f38022"], stroke: { curve: "smooth", width: 3 }, fill: { type: "gradient", gradient: { opacityFrom: .45, opacityTo: .03, stops: [0, 90, 100] } }, markers: { size: 4, colors: ["#f38022"], strokeColors: "#343840", strokeWidth: 3 }, xaxis: { categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] }, yaxis: { min: 0, max: 100, tickAmount: 4 } };
  const radialOptions = { ...chartBase, colors: ["#78adff"], plotOptions: { radialBar: { hollow: { size: "68%" }, track: { background: "rgba(255,255,255,.08)" }, dataLabels: { name: { color: "#d0d3d8", offsetY: 22 }, value: { color: "#f5f5f5", fontSize: "30px", fontWeight: 800, offsetY: -12, formatter: (value) => `${value}%` } } } }, stroke: { lineCap: "round" }, labels: ["Completion"] };
  const donutOptions = { ...chartBase, colors: ["#10b981", "#f59e0b", "#64748b"], labels: ["Published", "In review", "Draft"], legend: { position: "bottom", labels: { colors: "#d0d3d8" } }, plotOptions: { pie: { donut: { size: "72%" } } } };
  return <section className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,.75fr)]">
    <Card eyebrow="Learning activity" title="Weekly learner momentum" icon={Activity}><div className="flex items-center justify-between"><p className="text-xs text-muted">Lesson completions across the platform</p><span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500"><TrendingUp size={14} />12.6%</span></div><Chart type="area" height={265} options={areaOptions} series={[{ name: "Completions", data: [42, 61, 48, 76, 88, 67, 93] }]} /></Card>
    <Card eyebrow="Course health" title="Average completion" icon={Target}><Chart type="radialBar" height={250} options={radialOptions} series={[65]} /><p className="-mt-4 flex items-center justify-center gap-2 text-xs text-muted"><BookOpen size={14} />Across published courses</p></Card>
    <div className="xl:col-span-2"><Card eyebrow="Course portfolio" title="Content status at a glance"><div className="grid items-center gap-4 md:grid-cols-2"><Chart type="donut" height={270} options={donutOptions} series={[3, 1, 1]} /><div className="grid gap-3 sm:grid-cols-3"><Legend color="bg-emerald-500" label="Published" value="3" /><Legend color="bg-amber-500" label="In review" value="1" /><Legend color="bg-slate-500" label="Draft" value="1" /></div></div></Card></div>
  </section>;
}

function Card({ eyebrow, title, icon: Icon, children }) { return <article className="overflow-hidden rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_45px_rgb(10_15_25_/.16)] sm:p-6"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary">{Icon ? <Icon size={19} /> : null}</div><div><p className="text-sm font-semibold text-brand-primary">{eyebrow}</p><h2 className="font-display text-xl font-bold">{title}</h2></div></div><div className="mt-4">{children}</div></article>; }
function Legend({ color, label, value }) { return <div className="flex items-center justify-between rounded-xl bg-background p-3"><span className="flex items-center gap-2 text-sm text-muted"><span className={`size-2.5 rounded-full ${color}`} />{label}</span><strong>{value}</strong></div>; }
