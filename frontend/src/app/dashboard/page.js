"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Award,
  Brain,
  BookOpen,
  Flame,
  LockKeyhole,
  Play,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { PageHeading } from "@/components/student/LearningUI";
import { courses as learningCourses, levels, student } from "@/data/studentLearning";
import { courseProgress, lessonComplete, levelProgress, levelUnlocked, quizSummary, useLearningProgress } from "@/data/learningProgress";

const RadialProgress = dynamic(() => import("@/components/student/RadialProgress"), { ssr: false });

const stats = [
  { label: "Lessons complete", value: "7", note: "of 20 lessons", icon: BookOpen, color: "text-brand-primary", bg: "bg-brand-primary/10", visual: "lessons" },
  { label: "Average quiz score", value: "86%", note: "Best score: 100%", icon: Brain, color: "text-violet-500", bg: "bg-violet-500/10", visual: "quiz" },
  { label: "Points earned", value: "1,280", note: "220 to next level", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10", visual: "points" },
  { label: "Current streak", value: "5 days", note: "Personal best: 8", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10", visual: "streak" },
];

export default function DashboardPage() {
  const progress = useLearningProgress();
  const completedLessons = learningCourses.reduce((sum, course) => sum + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = learningCourses.reduce((sum, course) => sum + course.lessons.length, 0);
  const overallProgress = Math.round(completedLessons / totalLessons * 100);
  const quizStats = quizSummary(progress);
  const nextLesson = learningCourses.flatMap((course) => course.lessons
    .filter((lesson, index) => !lessonComplete(course.id, lesson, progress) && course.lessons.slice(0, index).every((previous) => lessonComplete(course.id, previous, progress)))
    .map((lesson) => ({ course, lesson })))[0];
  const activeLevel = levels.findIndex((level, index) => levelUnlocked(index, progress) && levelProgress(level, progress) < 100);
  const currentLevel = levels[activeLevel >= 0 ? activeLevel : levels.length - 1];
  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading items={[{ label: "Dashboard", href: "/dashboard" }, { label: `Welcome back, ${student.firstName}` }]} />
      <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(125deg,#008ed8,#006ca8_55%,#18496a)] p-6 text-white shadow-[0_22px_60px_rgb(0_109_168_/.22)] sm:p-8">
        <div className="relative z-10 max-w-2xl text-center sm:text-left">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-white/75">Continue where you left off</p>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            {nextLesson ? nextLesson.lesson.title : "You’ve completed every lesson"}
          </h1>
          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap">
            <Link href={nextLesson ? `/dashboard/lessons/${nextLesson.course.id}/${nextLesson.lesson.id}` : "/dashboard/courses"} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#006ca8] shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
              <Play size={17} fill="currentColor" /> {nextLesson ? "Continue learning" : "Browse courses"}
            </Link>
            <span className="text-sm font-semibold text-white/90">Overall path: {overallProgress}% complete</span>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border-[28px] border-white/10" /><div className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full border-[18px] border-white/[.07]" />
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-label="Learning summary">
        {stats.map(({ label, value, note, icon: Icon, color, bg, visual }) => (
          <article key={label} className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:min-h-60 sm:p-5">
            <div className="flex flex-col-reverse items-center gap-2 text-center sm:flex-row sm:justify-between sm:gap-4 sm:text-left">
              <p className="text-xs text-muted sm:text-sm">{label}</p>
              <span className={`dashboard-stat-icon grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${bg} ${color}`} style={{ "--icon-color": graphColor(visual), color: graphColor(visual) }}><Icon size={21} /></span>
            </div>
            <div className="flex flex-col items-center justify-center py-2 sm:flex-1 sm:py-0">
              <RadialProgress
                value={visual === "lessons" ? overallProgress : visual === "quiz" ? quizStats.average || 0 : visual === "points" ? Math.round(1280 / 1500 * 100) : Math.round(5 / 8 * 100)}
                displayValue={visual === "lessons" ? `${completedLessons}/${totalLessons}` : visual === "quiz" ? quizStats.average === null ? "—" : `${quizStats.average}%` : visual === "points" ? "1,280" : value}
                color={visual === "lessons" ? "#EA4335" : visual === "quiz" ? "#A64FA3" : visual === "points" ? "#4285F4" : "#f38022"}
                label={`${label} progress`}
              />
            </div>
            <p className="text-center text-xs text-muted">{visual === "lessons" ? `of ${totalLessons} lessons` : visual === "quiz" ? quizStats.best === null ? "No quizzes yet" : `Best score: ${quizStats.best}%` : note}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-500">Current level</p><h2 className="mt-1 font-display text-xl font-bold">{currentLevel.title}</h2></div><span className="grid size-12 place-items-center rounded-2xl bg-violet-500/10 text-violet-500"><Trophy size={24} /></span></div><p className="mt-5 text-sm leading-6 text-muted">Each course is open. Complete lessons in order within any course you choose.</p><div className="mt-5 h-3 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-violet-500" style={{ width: `${levelProgress(currentLevel, progress)}%` }} /></div><div className="mt-2 text-xs text-muted">{levelProgress(currentLevel, progress)}% complete</div><Link href="/dashboard/courses" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-bold text-white transition hover:brightness-110">View courses <ArrowUpRight size={16} /></Link></section>
        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent activity</h2>
            <Link href="/dashboard/progress" aria-label="View progress" className="grid size-9 place-items-center rounded-full border border-border text-muted transition-colors duration-200 hover:text-brand-primary"><ArrowUpRight size={17} /></Link>
          </div>
          <div className="mt-4 divide-y divide-border">
            {quizStats.results.slice(0, 3).map((result, index) => (
              <div key={`${result.key}-${index}`} className="flex items-center gap-3 py-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${result.score >= result.passingScore ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-500"}`}><Brain size={19} /></span>
                <div><p className="text-sm font-semibold">{result.title} quiz</p><p className="mt-1 text-xs text-muted">{result.score}% · {result.score >= result.passingScore ? "Passed" : "Try again"}</p></div>
              </div>
            ))}
            {!quizStats.results.length && <p className="py-4 text-sm text-muted">Finish a quiz to see your activity here.</p>}
          </div>
        </section>

      </div>
    </div>
  );
}

function KpiVisual({ type, color, overallProgress }) {
  if (type === "lessons") return <div className="mt-4 flex items-center gap-3"><span className={`relative grid size-10 place-items-center ${color}`}><svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="6" /><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="35 100" pathLength="100" /></svg><span className="relative grid size-7 place-items-center rounded-full bg-surface text-[10px] font-bold text-foreground">35%</span></span><span className="text-xs text-muted">Overall path</span></div>;
  if (type === "quiz") return <svg viewBox="0 0 160 32" className={`mt-4 h-8 w-full ${color}`} role="img" aria-label="Quiz score trend" title="Recent quiz score trend"><path d="M2 25 C22 28, 25 12, 45 17 S69 23, 86 10 S113 20, 132 8 S148 11, 158 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
  if (type === "points") return <div className="mt-4"><div className="h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full w-[85%] rounded-full bg-current ${color}`} /></div><div className="mt-1 flex justify-between text-[10px] text-muted"><span>1,280 XP</span><span>1,500 XP</span></div></div>;
  return <div className="mt-4 flex items-center gap-1.5" aria-label="Five day streak" title="Five active days this week"><span className="sr-only">Five active days this week</span>{[1, 2, 3, 4, 5, 6, 7].map((day) => <span key={day} className={`size-3 rounded-full ${day <= 5 ? `bg-current ${color}` : "bg-foreground/10"}`} />)}</div>;
}

function graphColor(visual) {
  if (visual === "lessons") return "#EA4335";
  if (visual === "quiz") return "#A64FA3";
  if (visual === "points") return "#4285F4";
  return "#f38022";
}
