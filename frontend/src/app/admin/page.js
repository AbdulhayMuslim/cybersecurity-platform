import Link from "next/link";
import { Activity, BookOpen, CheckCircle2, CircleAlert, ClipboardCheck, Clock3, PieChart, Sparkles, TrendingUp, Users } from "lucide-react";
import { AdminPageHeader, StatusBadge } from "@/components/admin/AdminUI";
import AdminOverviewCharts, { ContentStatusCard } from "@/components/admin/AdminOverviewCharts";
import { adminCourses } from "@/data/adminDashboard";

const stats = [
  { label: "Total students", value: "1,248", note: "+84 this month", icon: Users, color: "text-brand-primary", bg: "bg-brand-primary/10", trend: [32, 38, 35, 48, 52, 60, 68] },
  { label: "Published courses", value: "3", note: "2 awaiting publication", icon: BookOpen, color: "text-violet-500", bg: "bg-violet-500/10", trend: [20, 20, 28, 28, 40, 40, 48] },
  { label: "Lesson completions", value: "3,892", note: "+12.6% this month", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10", trend: [35, 42, 40, 55, 52, 72, 84] },
  { label: "Average quiz score", value: "82%", note: "+3% from last month", icon: ClipboardCheck, color: "text-amber-500", bg: "bg-amber-500/10", trend: [55, 50, 62, 60, 70, 68, 82] },
];

const activity = [
  { text: "Mina Rahimi completed Account Safety", time: "Recently", icon: CheckCircle2, color: "text-emerald-500" },
  { text: "Phishing Spotter quiz was updated", time: "1 hour ago", icon: ClipboardCheck, color: "text-violet-500" },
  { text: "18 new students joined the platform", time: "Today", icon: Users, color: "text-brand-primary" },
  { text: "Privacy Basics is ready for review", time: "Yesterday", icon: CircleAlert, color: "text-amber-500" },
];

export default function AdminOverview() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader eyebrow="Overview" title="Welcome back, AM" description="Here is what is happening across your learning platform today." />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Platform summary">{stats.map(({ label, value, note, icon: Icon, color, bg }) => <article key={label} className="flex min-h-48 flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)]"><div className="flex items-start justify-between gap-4"><p className="text-sm text-muted">{label}</p><span className={`-mt-1 grid size-11 shrink-0 place-items-center rounded-xl ${bg} ${color}`}><Icon size={21} /></span></div><p className="font-display text-3xl font-bold">{value}</p><p className="text-xs text-muted">{note}</p></article>)}</section>
    <AdminOverviewCharts />
    <div className="grid gap-4 xl:grid-cols-3">
      <ContentStatusCard />
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="font-display text-xl font-bold">Learner completion</h2></div><PieChart className="text-brand-primary" size={21} /></div><div className="mt-6 flex flex-col items-center gap-4"><RoundedDonut value={65} /><div className="w-full space-y-2"><CourseBar label="Account Safety" value={78} /><CourseBar label="Phishing & Social Engineering" value={64} /><CourseBar label="Safe Browsing" value={52} /></div></div></section>
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="font-display text-xl font-bold">What learners are doing</h2></div><Sparkles className="text-violet-500" size={21} /></div><div className="mt-6 grid grid-cols-2 gap-3"><Pulse label="Active today" value="86" note="students" /><Pulse label="Quiz attempts" value="1,757" note="this month" /></div><div className="mt-5 rounded-xl bg-violet-500/10 p-4 text-sm text-muted"><strong className="text-foreground">Strong momentum.</strong> Learners are completing more lessons this week than last week.</div></section>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">Recent courses</h2><Link href="/admin/courses" className="text-sm font-semibold text-brand-primary hover:underline">View all</Link></div><div className="mt-4 divide-y divide-border">{adminCourses.slice(0, 4).map(course => <div key={course.id} className="flex items-center justify-between gap-3 py-3.5"><div className="min-w-0"><p className="truncate text-sm font-semibold">{course.title}</p><p className="mt-1 text-xs text-muted">{course.lessons} lessons · {course.students} students</p></div><StatusBadge>{course.status}</StatusBadge></div>)}</div></section>
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center gap-2"><Activity className="text-brand-primary" size={21} /><h2 className="font-display text-xl font-bold">Recent activity</h2></div><div className="mt-4 divide-y divide-border">{activity.map(({ text, time, icon: Icon, color }) => <div key={text} className="flex gap-3 py-3.5"><span className={`mt-0.5 ${color}`}><Icon size={18} /></span><div><p className="text-sm font-medium">{text}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted"><Clock3 size={12} />{time}</p></div></div>)}</div></section>
    </div>
  </div>;
}

function MiniSparkline({ data, color }) { const min = Math.min(...data); const max = Math.max(...data); const points = data.map((value, index) => `${(index / (data.length - 1)) * 100},${28 - ((value - min) / (max - min || 1)) * 24}`).join(" "); return <svg className={`mt-4 h-9 w-full ${color}`} viewBox="0 0 100 30" preserveAspectRatio="none" aria-label="Metric trend" role="img"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="100" cy={points.split(" ").at(-1)?.split(",")[1]} r="2.3" fill="currentColor" /></svg>; }
function CourseBar({ label, value }) { return <div><div className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-muted">{label}</span><strong>{value}%</strong></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${value}%` }} /></div></div>; }
function RoundedDonut({ value }) { return <div className="relative grid size-28 shrink-0 place-items-center text-brand-primary"><svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="48" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="12" /><circle cx="64" cy="64" r="48" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${value} ${100 - value}`} pathLength="100" /></svg><span className="relative font-display text-2xl font-bold text-foreground">{value}%</span></div>; }
function Pulse({ label, value, note }) { return <div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">{label}</p><p className="mt-1 font-display text-xl font-bold">{value}</p><p className="mt-1 text-[11px] text-muted">{note}</p></div>; }
