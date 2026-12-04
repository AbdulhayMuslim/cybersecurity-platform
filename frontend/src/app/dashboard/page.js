"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Award,
  Brain,
  BookOpen,
  CheckCircle2,
  Flame,
  LockKeyhole,
  Play,
  ShieldCheck,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { PageHeading } from "@/components/student/LearningUI";
import { courses as learningCourses, levels, student } from "@/data/studentLearning";
import { courseProgress, lessonComplete, levelProgress, levelUnlocked, useLearningProgress } from "@/data/learningProgress";

const RadialProgress = dynamic(() => import("@/components/student/RadialProgress"), { ssr: false });

const stats = [
  { label: "Lessons complete", value: "7", note: "of 20 lessons", icon: BookOpen, color: "text-brand-primary", bg: "bg-brand-primary/10", visual: "lessons" },
  { label: "Average quiz score", value: "86%", note: "Best score: 100%", icon: Brain, color: "text-violet-500", bg: "bg-violet-500/10", visual: "quiz" },
  { label: "Points earned", value: "1,280", note: "220 to next level", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10", visual: "points" },
  { label: "Current streak", value: "5 days", note: "Personal best: 8", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10", visual: "streak" },
];

const activity = [
  { title: "Passed Password Basics quiz", meta: "Score: 90% · Today", icon: CheckCircle2, color: "text-brand-secondary", bg: "bg-brand-secondary/10" },
  { title: "Completed Strong Passwords", meta: "+100 points · Yesterday", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10" },
  { title: "Unlocked Quick Learner", meta: "Achievement · 3 days ago", icon: Trophy, color: "text-violet-500", bg: "bg-violet-500/10" },
];

export default function DashboardPage() {
  const progress = useLearningProgress();
  const completedLessons = learningCourses.reduce((sum, course) => sum + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = learningCourses.reduce((sum, course) => sum + course.lessons.length, 0);
  const overallProgress = Math.round(completedLessons / totalLessons * 100);
  const activeLevel = levels.findIndex((level, index) => levelUnlocked(index, progress) && levelProgress(level, progress) < 100);
  const currentLevel = levels[activeLevel >= 0 ? activeLevel : levels.length - 1];
  const courseCards = learningCourses.filter((course) => courseProgress(course, progress) > 0).slice(0, 3);
  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading items={[{ label: "Dashboard", href: "/dashboard" }, { label: `Welcome back, ${student.firstName}` }]} />
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(125deg,#008ed8,#006ca8_55%,#18496a)] p-6 text-white shadow-[0_22px_60px_rgb(0_109_168_/.22)] sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-white/75">Continue where you left off</p>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            Spot the Fake Login Page
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/dashboard/lessons/phishing-social-engineering/fake-login-pages" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#006ca8] shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
              <Play size={17} fill="currentColor" /> Continue learning
            </Link>
            <span className="text-sm font-semibold text-white/90">Overall path: {overallProgress}% complete</span>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border-[28px] border-white/10" /><div className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full border-[18px] border-white/[.07]" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Learning summary">
        {stats.map(({ label, value, note, icon: Icon, color, bg, visual }) => (
          <article key={label} className="flex min-h-64 flex-col rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm text-muted">{label}</p>
              <span className={`dashboard-stat-icon -mt-1 grid size-11 shrink-0 place-items-center rounded-xl ${bg} ${color}`} style={{ "--icon-color": graphColor(visual), color: graphColor(visual) }}><Icon size={21} /></span>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center">
              <RadialProgress
                value={visual === "lessons" ? overallProgress : visual === "quiz" ? 86 : visual === "points" ? Math.round(1280 / 1500 * 100) : Math.round(5 / 8 * 100)}
                displayValue={visual === "lessons" ? `${completedLessons}/${totalLessons}` : visual === "quiz" ? value : visual === "points" ? "1,280" : value}
                color={visual === "lessons" ? "#EA4335" : visual === "quiz" ? "#A64FA3" : visual === "points" ? "#4285F4" : "#f38022"}
                label={`${label} progress`}
              />
            </div>
            <p className="text-center text-xs text-muted">{visual === "lessons" ? `of ${totalLessons} lessons` : note}</p>
          </article>
        ))}
      </section>

      <div>
        <section className="rounded-3xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.15em] text-brand-primary">Your learning</p>
              <h2 className="mt-1 font-display text-xl font-bold">Courses in progress</h2>
            </div>
            <Link href="/dashboard/lessons" className="shrink-0 text-sm font-semibold text-brand-primary transition-colors duration-200 hover:underline">View all</Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {courseCards.map((course) => { const value = courseProgress(course, progress); const title = course.shortTitle; const detail = `${course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length} of ${course.lessons.length} lessons`; const Icon = course.icon === "lock" ? LockKeyhole : course.icon === "target" ? Target : ShieldCheck; const color = course.color === "violet" ? "bg-violet-500" : course.color === "green" ? "bg-brand-secondary" : "bg-brand-primary"; return (
              <article key={title} className="rounded-2xl border border-border bg-background/40 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-brand-primary/40 hover:shadow-[0_10px_24px_rgb(20_20_20_/.06)]">
                <span className={`grid size-11 place-items-center rounded-xl text-white ${color}`}><Icon size={21} /></span>
                <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
                <p className="mt-1 text-xs text-muted">{detail}</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted">Progress</span><span className="font-semibold">{value}%</span>
                </div>
              </article>
            ); })}
          </div>
        </section>

      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,.65fr)]">
        <section className="rounded-3xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-500">Current level</p><h2 className="mt-1 font-display text-xl font-bold">{currentLevel.title}</h2></div><span className="grid size-12 place-items-center rounded-2xl bg-violet-500/10 text-violet-500"><Trophy size={24} /></span></div><p className="mt-5 text-sm leading-6 text-muted">Complete every course in this level to unlock the next one.</p><div className="mt-5 h-3 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-violet-500" style={{ width: `${levelProgress(currentLevel, progress)}%` }} /></div><div className="mt-2 text-xs text-muted">{levelProgress(currentLevel, progress)}% complete</div><Link href="/dashboard/achievements" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-bold text-white transition hover:brightness-110">View levels <ArrowUpRight size={16} /></Link></section>
      </div>

      <div className="grid gap-4 lg:gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent activity</h2>
            <Link href="/dashboard/progress" aria-label="View progress" className="grid size-9 place-items-center rounded-full border border-border text-muted transition-colors duration-200 hover:text-brand-primary"><ArrowUpRight size={17} /></Link>
          </div>
          <div className="mt-4 divide-y divide-border">
            {activity.map(({ title, meta, icon: Icon, color, bg }) => (
              <div key={title} className="flex items-center gap-3 py-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${bg} ${color}`}><Icon size={19} /></span>
                <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted">{meta}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-500">Latest achievement</p><h2 className="mt-1 font-display text-xl font-bold">Quiz Master</h2></div>
            <span className="grid size-14 place-items-center rounded-2xl bg-violet-500/10 text-violet-500"><Award size={28} /></span>
          </div>
          <p className="mt-5 text-sm leading-6 text-muted">You scored 90% or higher on three quizzes. Keep the sharp thinking going.</p>
          <Link href="/dashboard/achievements" className="mt-5 inline-flex min-h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold transition-colors duration-200 hover:border-violet-500 hover:text-violet-500">See achievements</Link>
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
