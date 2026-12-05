"use client";

import { BookOpenCheck, Brain, Radar, TrendingUp, Trophy } from "lucide-react";
import { courses } from "@/data/studentLearning";
import { courseProgress, lessonComplete, quizSummary, useLearningProgress } from "@/data/learningProgress";
import { PageHeading } from "./LearningUI";
import { LearningHealthChart, MasteryRadarChart } from "./AnalyticsCharts";

const colors = ["bg-brand-primary", "bg-violet-500", "bg-brand-secondary", "bg-amber-500", "bg-red-500"];

export default function ProgressDashboard() {
  const progress = useLearningProgress();
  const completedLessons = courses.reduce((sum, course) => sum + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0);
  const overall = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
  const { results, average, best } = quizSummary(progress);
  const completedCourses = courses.filter((course) => courseProgress(course, progress) === 100).length;
  const startedCourses = courses.filter((course) => course.lessons.some((lesson) => lessonComplete(course.id, lesson, progress) || progress[`${course.id}/${lesson.id}/steps`] === true || results.some((result) => result.courseId === course.id))).length;
  const coverage = courses.map((course, index) => ({ title: course.shortTitle || course.title, value: courseProgress(course, progress), color: colors[index] }));
  const stats = [
    { label: "Overall completion", value: `${overall}%`, note: `${completedLessons} of ${totalLessons} lessons`, icon: BookOpenCheck, tone: "text-brand-primary", soft: "bg-brand-primary/10", visual: "ring" },
    { label: "Average quiz score", value: average === null ? "—" : `${average}%`, note: `${results.length} ${results.length === 1 ? "attempt" : "attempts"}`, icon: Brain, tone: "text-violet-500", soft: "bg-violet-500/10", visual: "bar", percent: average || 0 },
    { label: "Best quiz score", value: best === null ? "—" : `${best}%`, note: best === null ? "No quizzes yet" : "Your highest attempt", icon: Trophy, tone: "text-amber-500", soft: "bg-amber-500/10", visual: "bar", percent: best || 0 },
    { label: "Courses complete", value: `${completedCourses}/${courses.length}`, note: `${startedCourses} ${startedCourses === 1 ? "course" : "courses"} started`, icon: TrendingUp, tone: "text-brand-secondary", soft: "bg-brand-secondary/10", visual: "bar", percent: courses.length ? completedCourses / courses.length * 100 : 0 },
  ];

  return <div className="space-y-4 lg:space-y-6">
    <PageHeading title="Your progress" />
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Progress summary">
      {stats.map((item) => <StatCard key={item.label} {...item} overall={overall} />)}
    </section>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-bold sm:text-xl">Course completion</h2><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary sm:size-11"><Radar size={21} /></span></div><div className="-my-4 flex min-w-0 justify-center"><div className="w-full max-w-[360px] translate-x-4 sm:translate-x-0"><MasteryRadarChart /></div></div><div className="grid gap-3 sm:grid-cols-2">{coverage.map(({ title, value, color }) => <div key={title} className="min-w-0"><div className="mb-1.5 flex justify-between gap-2 text-xs"><span className="min-w-0 text-muted">{title}</span><strong className="shrink-0">{value}%</strong></div><div className="h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div></div>)}</div></section>
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-6"><h2 className="font-display text-lg font-bold sm:text-xl">Learning snapshot</h2><LearningHealthChart values={[overall, average || 0, courses.length ? Math.round(startedCourses / courses.length * 100) : 0, courses.length ? Math.round(completedCourses / courses.length * 100) : 0]} /></section>
    </div>

    <section className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="p-5 sm:p-6"><h2 className="font-display text-xl font-bold">Recent quiz scores</h2></div>{results.length ? <><div className="grid gap-3 px-4 pb-4 sm:px-6 sm:pb-6 md:hidden">{results.slice(0, 6).map((item, index) => <QuizCard key={`${item.key}-${index}`} item={item} />)}</div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[42rem] text-left text-sm"><thead className="border-y border-border bg-foreground/[.03] text-muted"><tr><th className="px-6 py-3 font-semibold">Quiz</th><th className="px-6 py-3 font-semibold">Course</th><th className="px-6 py-3 font-semibold">Date</th><th className="px-6 py-3 font-semibold">Score</th><th className="px-6 py-3 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-border">{results.slice(0, 6).map((item, index) => <QuizRow key={`${item.key}-${index}`} item={item} />)}</tbody></table></div></> : <p className="px-5 pb-6 text-sm text-muted sm:px-6">Your quiz results will appear here after you finish a quiz.</p>}</section>
  </div>;
}

function Status({ item }) {
  const passed = item.score >= item.passingScore;
  return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${passed ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{passed ? "Passed" : "Try again"}</span>;
}

function ScoreBar({ item, compact = false }) {
  return <div className="flex items-center gap-3"><div className={`h-2 overflow-hidden rounded-full bg-foreground/10 ${compact ? "flex-1" : "w-24"}`}><div className={`h-full rounded-full ${item.score >= item.passingScore ? "bg-brand-secondary" : "bg-amber-500"}`} style={{ width: `${item.score}%` }} /></div><strong className="text-sm">{item.score}%</strong></div>;
}

function resultDate(item) {
  return item.date ? new Date(item.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Saved earlier";
}

function QuizCard({ item }) {
  return <article className="min-w-0 rounded-2xl border border-border bg-background/40 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-sm text-muted">{item.course}</p></div><Status item={item} /></div><div className="mt-4"><ScoreBar item={item} compact /></div><p className="mt-3 text-xs text-muted">{resultDate(item)}</p></article>;
}

function QuizRow({ item }) {
  return <tr className="transition-colors hover:bg-foreground/[.025]"><td className="px-6 py-4 font-semibold">{item.title}</td><td className="px-6 py-4 text-muted">{item.course}</td><td className="px-6 py-4 text-muted">{resultDate(item)}</td><td className="px-6 py-4"><ScoreBar item={item} /></td><td className="px-6 py-4"><Status item={item} /></td></tr>;
}

function StatCard({ label, value, note, icon: Icon, tone, soft, visual, overall, percent }) {
  return <article className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 text-center shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:min-h-60 sm:p-5 sm:text-left"><div className="flex flex-col-reverse items-center gap-2 sm:flex-row sm:justify-between sm:gap-4"><p className="text-xs text-muted sm:text-sm">{label}</p><span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${tone} ${soft}`}><Icon size={21} /></span></div><div className="flex flex-1 flex-col items-center justify-center py-3 sm:py-5"><p className="font-display text-xl font-bold tabular-nums sm:text-2xl">{value}</p><p className="mt-1 text-xs text-muted">{note}</p></div><div className="h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full bg-current ${tone}`} style={{ width: `${visual === "ring" ? overall : percent}%` }} /></div></article>;
}
