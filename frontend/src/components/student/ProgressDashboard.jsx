"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, Brain, Radar, TrendingUp, Trophy } from "lucide-react";
import { courses, quizHistory } from "@/data/studentLearning";
import { lessonComplete, useLearningProgress } from "@/data/learningProgress";
import { PageHeading } from "./LearningUI";
import { LearningHealthChart, MasteryRadarChart } from "./AnalyticsCharts";

const stats = [
  { label: "Overall completion", value: "35%", note: "7 of 20 lessons", icon: BookOpenCheck, tone: "text-brand-primary", soft: "bg-brand-primary/10", visual: "ring" },
  { label: "Average quiz score", value: "86%", note: "Across 4 quizzes", icon: Brain, tone: "text-violet-500", soft: "bg-violet-500/10", visual: "spark" },
  { label: "Best quiz score", value: "100%", note: "Password managers", icon: Trophy, tone: "text-amber-500", soft: "bg-amber-500/10", visual: "trophy" },
];

const mastery = [
  ["Account safety", 90, "bg-brand-primary"],
  ["Phishing", 68, "bg-violet-500"],
  ["Safe browsing", 55, "bg-brand-secondary"],
  ["Privacy", 30, "bg-amber-500"],
];

export default function ProgressDashboard() {
  const progress = useLearningProgress();
  const completedLessons = courses.reduce((sum, course) => sum + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0);
  const overallProgress = Math.round(completedLessons / totalLessons * 100);
  return <div className="space-y-4 lg:space-y-6">
    <PageHeading title="Your progress" />

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Progress summary">
      {stats.map((item) => <StatCard key={item.label} {...item} value={item.visual === "ring" ? `${overallProgress}%` : item.value} note={item.visual === "ring" ? `${completedLessons} of ${totalLessons} lessons` : item.note} overallProgress={overallProgress} />)}
    </section>

    <div>
      <section className="flex h-full flex-col rounded-2xl border border-amber-500/25 bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-500"><TrendingUp size={21} /></span><h2 className="font-display text-lg font-bold sm:text-xl">Needs review</h2></div><span className="shrink-0 whitespace-nowrap rounded-full bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-600 dark:text-amber-300">76% score</span></div>
        <h3 className="mt-6 font-display text-lg font-bold">Unsafe links</h3>
        <div className="mt-4"><div className="mb-2 flex justify-between text-sm"><span className="text-muted">Topic mastery</span><strong>64%</strong></div><div className="h-2.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full w-[64%] rounded-full bg-amber-500" /></div></div>
        <div className="mt-5 rounded-2xl bg-amber-500/10 p-4 text-sm text-muted">Review link previews and browser warnings before trying the quiz again.</div>
        <Link href="/dashboard/lessons/safe-browsing/unsafe-links" className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-white transition hover:brightness-105">Review lesson <ArrowRight size={16} /></Link>
      </section>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-bold sm:text-xl">Security skill coverage</h2><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><Radar size={21} /></span></div><div className="-my-4 flex min-w-0 justify-center sm:translate-x-3"><MasteryRadarChart /></div><div className="grid gap-3 sm:grid-cols-2">{mastery.map(([label, value, color]) => <div key={label}><div className="mb-1.5 flex justify-between text-xs"><span className="text-muted">{label}</span><strong>{value}%</strong></div><div className="h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div></div>)}</div></section>
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><h2 className="font-display text-xl font-bold">Learning health</h2><LearningHealthChart /></section>
    </div>

    <section className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="p-5 sm:p-6"><h2 className="font-display text-xl font-bold">Recent quiz scores</h2></div><div className="grid gap-3 px-4 pb-4 sm:px-6 sm:pb-6 md:hidden">{quizHistory.map((item) => <article key={`${item.title}-${item.date}`} className="rounded-2xl border border-border bg-background/40 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-sm text-muted">{item.course}</p></div><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${item.status === "Passed" ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{item.status}</span></div><div className="mt-4 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full ${item.score >= 80 ? "bg-brand-secondary" : "bg-amber-500"}`} style={{ width: `${item.score}%` }} /></div><strong className="text-sm">{item.score}%</strong></div><p className="mt-3 text-xs text-muted">{item.date}</p></article>)}</div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[42rem] text-left text-sm"><thead className="border-y border-border bg-foreground/[.03] text-muted"><tr><th className="px-6 py-3 font-semibold">Quiz</th><th className="px-6 py-3 font-semibold">Course</th><th className="px-6 py-3 font-semibold">Date</th><th className="px-6 py-3 font-semibold">Score</th><th className="px-6 py-3 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-border">{quizHistory.map((item) => <tr key={`${item.title}-${item.date}`} className="transition-colors hover:bg-foreground/[.025]"><td className="px-6 py-4 font-semibold">{item.title}</td><td className="px-6 py-4 text-muted">{item.course}</td><td className="px-6 py-4 text-muted">{item.date}</td><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="h-2 w-24 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full ${item.score >= 80 ? "bg-brand-secondary" : "bg-amber-500"}`} style={{ width: `${item.score}%` }} /></div><strong>{item.score}%</strong></div></td><td className="px-6 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === "Passed" ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{item.status}</span></td></tr>)}</tbody></table></div></section>
  </div>;
}

function StatCard({ label, value, note, icon: Icon, tone, soft, visual, overallProgress }) {
  return <article className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] transition duration-200 hover:-translate-y-0.5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-muted">{label}</p><p className="mt-2 font-display text-2xl font-bold">{value}</p><p className="mt-1 text-xs text-muted">{note}</p></div><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone} ${soft}`}><Icon size={21} /></span></div><StatVisual type={visual} tone={tone} overallProgress={overallProgress} /></article>;
}

function StatVisual({ type, tone, overallProgress }) {
  if (type === "ring") return <div className="mt-4 flex items-center gap-3"><span className={`relative grid size-10 place-items-center ${tone}`}><svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="6" /><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="35 100" pathLength="100" /></svg><span className="relative grid size-7 place-items-center rounded-full bg-surface text-[10px] font-bold text-foreground">35%</span></span><span className="text-xs text-muted">Course path</span></div>;
  if (type === "spark") return <svg viewBox="0 0 160 30" className={`mt-4 h-8 w-full ${tone}`} aria-label="Quiz score trend"><path d="M2 24 C22 26 27 12 46 17 S70 22 88 9 S113 18 133 7 S150 10 158 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
  if (type === "bars") return <div className="mt-4 flex h-8 items-end gap-1.5">{[35, 55, 42, 75, 62, 90, 70].map((height, index) => <span key={index} className={`flex-1 rounded-t ${tone} bg-current`} style={{ height: `${height}%`, opacity: index === 5 ? 1 : .6 }} />)}</div>;
  return <div className="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full w-full rounded-full ${tone} bg-current`} /></div>;
}
