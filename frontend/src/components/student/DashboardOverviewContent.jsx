"use client";


import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Brain,
  BookOpen,
  Flame,
  MailWarning,
  Play,
  Star,
  Trophy,
} from "lucide-react";
import { iconMap, PageHeading } from "@/components/student/LearningUI";
import { dashboardStatIcon } from "@/components/shared/dashboardStatIcon";
import { courses as learningCourses } from "@/data/studentLearning";
import { courseProgress, learningSummary, lessonComplete } from "@/data/learningProgress";
import { profileFirstName } from "@/data/profileDetails";

const RadialProgress = dynamic(() => import("@/components/student/RadialProgress"), { ssr: false });

const stats = [
  { label: "Lessons complete", value: "7", note: "of 20 lessons", icon: BookOpen, color: "text-brand-primary", bg: "bg-brand-primary/10", visual: "lessons" },
  { label: "Average quiz score", value: "86%", note: "Best score: 100%", icon: Brain, color: "text-violet-500", bg: "bg-violet-500/10", visual: "quiz" },
  { label: "Courses started", icon: Star, color: "text-amber-500", bg: "bg-amber-500/10", visual: "started" },
  { label: "Courses completed", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10", visual: "completed" },
];

export default function DashboardOverviewContent({ profile, progress, showHeading = true, adminPreview = false }) {
  const firstName = profileFirstName(profile.name, "Student");
  const { completedLessons, totalLessons, overall: overallProgress, completedCourses, startedCourses, quiz: quizStats } = learningSummary(progress);
  const incompleteCourses = learningCourses.filter((course) => courseProgress(course, progress) < 100);
  const recentCourse = quizStats.results.map((result) => incompleteCourses.find((course) => course.id === result.courseId)).find(Boolean);
  const startedCourse = incompleteCourses.find((course) => courseProgress(course, progress) > 0 || course.lessons.some((lesson) => progress[`${course.id}/${lesson.id}/steps`] === true));
  const currentCourse = recentCourse ?? startedCourse ?? incompleteCourses[0] ?? null;
  const currentCourseProgress = currentCourse ? courseProgress(currentCourse, progress) : 100;
  const CurrentCourseIcon = currentCourse
    ? adminPreview && currentCourse.id === "phishing-social-engineering" ? MailWarning : iconMap[currentCourse.icon] ?? BookOpen
    : Trophy;
  const nextLesson = currentCourse?.lessons.find((lesson) => !lessonComplete(currentCourse.id, lesson, progress));
  return (
    <div className="space-y-4 lg:space-y-6">
      {showHeading && <PageHeading items={[{ label: "Dashboard", href: "/dashboard" }, { label: `Welcome back, ${firstName}` }]} />}
      {!adminPreview && <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(125deg,#008ed8,#006ca8_55%,#18496a)] p-6 text-white shadow-[0_22px_60px_rgb(0_109_168_/.22)] sm:p-8">
        <div className="relative z-10 max-w-2xl text-center sm:text-left">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-white/75">Continue where you left off</p>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            {nextLesson ? nextLesson.title : "You’ve completed every lesson"}
          </h1>
          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap">
            <Link href={nextLesson ? `/dashboard/lessons/${currentCourse.id}/${nextLesson.id}` : "/dashboard/courses"} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#006ca8] shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
              <Play size={17} fill="currentColor" /> {nextLesson ? "Continue learning" : "Browse courses"}
            </Link>
            <span className="text-sm font-semibold text-white/90">Overall path: {overallProgress}% complete</span>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border-[28px] border-white/10" /><div className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full border-[18px] border-white/[.07]" />
      </section>}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-label="Learning summary">
        {stats.map(({ label, icon: Icon, color, bg, visual }) => (
          <article key={label} className={`flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 shadow-[0_10px_30px_rgb(20_20_20_/.04)] ${adminPreview ? "sm:min-h-40 sm:p-4" : "sm:min-h-60 sm:p-5"}`}>
            <div className="flex items-start justify-between gap-2 text-left sm:gap-4">
              <p className="text-xs text-muted sm:text-sm">{label}</p>
              <span className={`${dashboardStatIcon} ${bg} ${color} ${adminPreview ? "!size-8 sm:!size-9" : ""}`} style={{ "--icon-color": graphColor(visual), color: graphColor(visual) }}><Icon size={adminPreview ? 17 : 21} /></span>
            </div>
            <div className="flex flex-col items-center justify-center py-2 sm:flex-1 sm:py-0">
              <RadialProgress
                compact={adminPreview}
                value={visual === "lessons" ? overallProgress : visual === "quiz" ? quizStats.average || 0 : visual === "started" ? Math.round(startedCourses / learningCourses.length * 100) : Math.round(completedCourses / learningCourses.length * 100)}
                displayValue={visual === "lessons" ? `${completedLessons}/${totalLessons}` : visual === "quiz" ? quizStats.average === null ? "—" : `${quizStats.average}%` : visual === "started" ? `${startedCourses}/${learningCourses.length}` : `${completedCourses}/${learningCourses.length}`}
                color={visual === "lessons" ? "#EA4335" : visual === "quiz" ? "#A64FA3" : visual === "started" ? "#4285F4" : "#f38022"}
                label={`${label} progress`}
              />
            </div>
            <p className="text-center text-xs text-muted">{visual === "lessons" ? `of ${totalLessons} lessons` : visual === "quiz" ? quizStats.best === null ? "No quizzes yet" : `Best score: ${quizStats.best}%` : `of ${learningCourses.length} courses`}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-500">{currentCourse ? "Current course" : "Courses complete"}</p><h2 className="mt-1 font-display text-xl font-bold">{currentCourse?.title ?? "All courses completed"}</h2></div><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-500"><CurrentCourseIcon size={24} /></span></div><p className="mt-5 text-sm leading-6 text-muted">{currentCourse?.description ?? "You have completed every lesson. You can revisit any course."}</p><div className="mt-5 h-3 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-label={currentCourse ? `${currentCourse.title} progress` : "All courses progress"} aria-valuenow={currentCourseProgress} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-violet-500" style={{ width: `${currentCourseProgress}%` }} /></div><div className="mt-2 text-xs text-muted">{currentCourseProgress}% complete</div>{!adminPreview && <Link href={currentCourse ? `/dashboard/lessons#course-${currentCourse.id}` : "/dashboard/courses"} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-bold text-white transition hover:brightness-110">{currentCourse ? "View lessons" : "View courses"} <ArrowUpRight size={16} /></Link>}</section>
        {adminPreview ? <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">Recent activity</h2>
          <div className="mt-4 divide-y divide-border">
            {quizStats.results.slice(0, 3).map((result, index) => <div key={`${result.key}-${index}`} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto] sm:gap-x-4">
              <p className="font-semibold">{result.title} quiz</p>
              <p className="text-muted sm:text-right">{result.date ? new Date(result.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Saved earlier"}</p>
              <p className="text-muted">{result.course}</p>
              <p className="font-semibold tabular-nums sm:text-right">{result.score}% · {result.score >= result.passingScore ? "Passed" : "Not passed"}</p>
            </div>)}
            {!quizStats.results.length && <p className="py-4 text-sm text-muted">No quiz activity yet.</p>}
          </div>
        </section> : <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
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
        </section>}

      </div>
    </div>
  );
}

function graphColor(visual) {
  if (visual === "lessons") return "#EA4335";
  if (visual === "quiz") return "#A64FA3";
  if (visual === "started") return "#4285F4";
  return "#f38022";
}
