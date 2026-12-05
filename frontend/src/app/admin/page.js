"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Layers3, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons, adminQuizzes, adminStudents } from "@/data/adminDashboard";
import { courses, levels } from "@/data/studentLearning";
import { courseProgress, learningSummary, useLearningProgress } from "@/data/learningProgress";

export default function AdminOverview() {
  const progress = useLearningProgress();
  const { completedLessons, totalLessons, overall, startedCourses, completedCourses, quiz: quizzes } = learningSummary(progress);
  const stats = [
    { label: "Courses", value: adminCourses.length, note: "All open to students", icon: BookOpen, color: "text-brand-primary", bg: "bg-brand-primary/10", href: "/admin/courses" },
    { label: "Lessons", value: adminLessons.length, note: "Completed in course order", icon: Layers3, color: "text-violet-500", bg: "bg-violet-500/10", href: "/admin/content" },
    { label: "Knowledge checks", value: adminQuizzes.length, note: "80% pass mark", icon: ClipboardCheck, color: "text-amber-500", bg: "bg-amber-500/10", href: "/admin/quizzes" },
    { label: "Local learner", value: `${overall}%`, note: `${completedLessons} of ${adminLessons.length} lessons complete`, icon: Users, color: "text-brand-secondary", bg: "bg-brand-secondary/10", href: "/admin/students" },
  ];
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Learning overview" description="Current course catalog and progress saved on this device." />
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Learning catalog summary">{stats.map(({ label, value, note, icon: Icon, color, bg, href }) => <Link key={label} href={href} className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 shadow-[0_10px_30px_rgb(20_20_20_/.04)] transition-colors hover:border-brand-primary/50 sm:min-h-44 sm:p-5"><div className="flex flex-col-reverse items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-left"><p className="text-xs text-muted sm:text-sm">{label}</p><span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${bg} ${color}`}><Icon size={21} /></span></div><p className="mt-3 text-center font-display text-2xl font-bold sm:mt-auto sm:text-left sm:text-3xl">{value}</p><p className="mt-1 text-center text-xs text-muted sm:text-left">{note}</p></Link>)}</section>

    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="learner-snapshot-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="learner-snapshot-title" className="font-display text-xl font-bold">Local learner snapshot</h2><Link href="/admin/students" className="text-sm font-semibold text-brand-primary hover:underline">View student</Link></div>
      <p className="mt-1 text-xs text-muted">The same progress summary shown on the student dashboard, saved on this device.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Lessons complete", value: `${completedLessons}/${totalLessons}` },
          { label: "Average quiz score", value: quizzes.average === null ? "—" : `${quizzes.average}%` },
          { label: "Courses started", value: `${startedCourses}/${courses.length}` },
          { label: "Courses completed", value: `${completedCourses}/${courses.length}` },
        ].map(({ label, value }) => <div key={label} className="rounded-xl bg-background p-3 sm:p-4"><p className="text-xs text-muted sm:text-sm">{label}</p><p className="mt-2 font-display text-xl font-bold sm:text-2xl">{value}</p></div>)}
      </div>
    </section>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="font-display text-xl font-bold">Student course progress</h2><p className="mt-1 text-xs text-muted">Local learner preview · {adminStudents[0].name}</p></div><Link href="/admin/students" aria-label="View students" className="text-brand-primary"><ArrowRight size={20} /></Link></div><div className="mt-6 space-y-5">{courses.map((course) => { const value = courseProgress(course, progress); return <div key={course.id}><div className="flex justify-between gap-3 text-sm"><span className="min-w-0 font-medium">{course.title}</span><strong className="shrink-0 tabular-nums">{value}%</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${value}%` }} /></div></div>; })}</div></section>
      <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-6"><h2 className="font-display text-xl font-bold">How learning works</h2><div className="mt-5 space-y-4">{[
        ["Courses stay open", "Students can start any of the five courses."],
        ["Lessons follow an order", "Each lesson unlocks when the previous lesson in that course is complete."],
        ["Short steps, then a quiz", "Students finish three learning steps before the knowledge check."],
        ["Pass to continue", "A score of 80% or higher completes the lesson and unlocks the next one."],
      ].map(([title, detail]) => <div key={title} className="flex gap-3"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-secondary/10 text-brand-secondary"><CheckCircle2 size={17} /></span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-5 text-muted">{detail}</p></div></div>)}</div><p className="mt-6 border-t border-border pt-4 text-xs text-muted">{levels.length} learning levels group the courses for progress tracking.</p></section>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">Course catalog</h2><Link href="/admin/courses" className="text-sm font-semibold text-brand-primary hover:underline">View all</Link></div><div className="mt-4 divide-y divide-border">{adminCourses.map((course) => <div key={course.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-semibold">{course.title}</p><p className="mt-1 text-xs text-muted">{course.lessons} lessons · {course.quizzes} quizzes</p></div><span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Published</span></div>)}</div></section>
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">Local quiz activity</h2><Link href="/admin/quizzes" className="text-sm font-semibold text-brand-primary hover:underline">View quizzes</Link></div>{quizzes.results.length ? <div className="mt-4 divide-y divide-border">{quizzes.results.slice(0, 5).map((result, index) => <div key={`${result.key}-${index}`} className="flex justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-semibold">{result.title}</p><p className="mt-1 text-xs text-muted">{result.course}</p></div><span className={`shrink-0 text-sm font-bold ${result.score >= result.passingScore ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>{result.score}%</span></div>)}</div> : <p className="mt-5 text-sm text-muted">Quiz attempts from this browser will appear here.</p>}</section>
    </div>
    <p className="text-xs text-muted">Platform-wide enrollment and activity require a shared backend. Admin catalog edits currently stay in this browser.</p>
  </div>;
}
