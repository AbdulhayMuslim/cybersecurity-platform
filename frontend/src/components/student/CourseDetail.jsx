"use client";

import Link from "next/link";
import { BookOpen, CheckCircle2, LockKeyhole, Play, RotateCcw } from "lucide-react";
import { Breadcrumbs, CompletionMark, courseColor, iconMap, ProgressBar } from "./LearningUI";
import { courseProgress, courseUnlocked, lessonComplete, useLearningProgress } from "@/data/learningProgress";

export default function CourseDetail({ course }) {
  const learningProgress = useLearningProgress();
  const progress = courseProgress(course, learningProgress);
  const unlocked = courseUnlocked(course.id, learningProgress);
  const Icon = iconMap[course.icon];
  const colors = courseColor[course.color];
  return (
    <div className="space-y-4 lg:space-y-6">
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "My courses", href: "/dashboard/lessons" }, { label: course.title }]} />
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className={`p-6 text-white sm:p-8 ${colors.solid}`}>
          <span className="grid size-12 place-items-center rounded-2xl bg-white/15"><Icon size={25} /></span>
          <p className="mt-6 text-sm font-bold uppercase tracking-[.16em] text-white/75">Course</p>
          <h1 className="mt-2 max-w-3xl font-display text-2xl font-bold sm:text-4xl">{course.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/85">{course.description}</p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold text-white/90"><span className="inline-flex items-center gap-2"><BookOpen size={17} /> {course.lessons.length} lessons</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={17} /> {progress}% complete</span></div>
        </div>
        <div className="p-5 sm:p-7"><ProgressBar value={progress} color={colors.bar} label={`${course.lessons.filter((lesson) => lessonComplete(course.id, lesson, learningProgress)).length} of ${course.lessons.length} lessons complete`} /></div>
      </section>

      <section>
        <div className="mb-4"><p className="text-sm font-bold uppercase tracking-[.16em] text-brand-primary">Course plan</p><h2 className="mt-1 font-display text-2xl font-bold">Lessons and practice</h2></div>
        <div className="space-y-3">
          {course.lessons.map((lessonItem, index) => {
            const complete = lessonComplete(course.id, lessonItem, learningProgress);
            const unavailable = !unlocked;
            return <article key={lessonItem.id} className={`flex flex-col gap-4 rounded-2xl border bg-surface p-4 sm:flex-row sm:items-center ${unlocked && !complete && course.lessons.slice(0, index).every((previous) => lessonComplete(course.id, previous, learningProgress)) ? "border-brand-primary shadow-[0_10px_30px_rgb(0_145_222_/.10)]" : "border-border"}`}>
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                {complete ? <CompletionMark /> : <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${unavailable ? "bg-foreground/5 text-muted" : "bg-brand-primary/10 text-brand-primary"}`}>{unavailable ? <LockKeyhole size={14} /> : index + 1}</span>}
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-base font-bold">{lessonItem.title}</h3></div><p className="mt-1 text-sm leading-6 text-muted">{lessonItem.description}</p><p className="mt-2 text-xs font-semibold text-muted">{lessonItem.quizzes.length} required quiz{lessonItem.quizzes.length === 1 ? "" : "zes"}</p></div>
              </div>
              {unavailable ? <span className="self-start rounded-xl bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-muted sm:self-center">Locked</span> : <Link href={`/dashboard/lessons/${course.id}/${lessonItem.id}`} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-bold text-white transition-colors duration-200 hover:bg-brand-primary-hover dark:text-brand-contrast sm:min-h-10 sm:w-auto">{complete ? <RotateCcw size={16} /> : <Play size={16} fill="currentColor" />}{complete ? "Review" : "Start"}</Link>}
            </article>;
          })}
        </div>
      </section>
    </div>
  );
}
