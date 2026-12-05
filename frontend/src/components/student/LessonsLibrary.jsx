"use client";

import Link from "next/link";
import { ArrowRight, Check, LockKeyhole, Play } from "lucide-react";
import { levels } from "@/data/studentLearning";
import { lessonComplete, lessonUnlocked, levelProgress, levelUnlocked, useLearningProgress } from "@/data/learningProgress";
import { iconMap, PageHeading } from "./LearningUI";

const levelColors = ["#d96d12", "#315da8", "#8651b5"];

export default function LessonsLibrary({ courses }) {
  const progress = useLearningProgress();
  const visibleLevels = levels.map((level, levelIndex) => {
    const groups = level.courseIds.map((id) => {
      const course = courses.find((item) => item.id === id);
      if (!course) return null;
      const lessons = course.lessons.map((lesson, index) => {
        const complete = lessonComplete(course.id, lesson, progress);
        const available = lessonUnlocked(course, lesson.id, progress);
        return { ...lesson, complete, available, number: index + 1 };
      });
      return lessons.length ? { course, lessons } : null;
    }).filter(Boolean);
    return groups.length ? { level, levelIndex, groups } : null;
  }).filter(Boolean);

  return (
    <div className="space-y-5 lg:space-y-7">
      <PageHeading title="My courses" />

      {visibleLevels.length ? visibleLevels.map(({ level, levelIndex, groups }) => {
        const unlocked = levelUnlocked(levelIndex, progress);
        const percent = levelProgress(level, progress);
        const LevelIcon = iconMap[level.icon];
        return (
          <section key={level.id} className="space-y-4" aria-labelledby={`level-${level.id}`}>
            <div className="relative overflow-hidden rounded-2xl p-5 text-white sm:p-7" style={{ background: `linear-gradient(115deg, ${levelColors[levelIndex]}, color-mix(in srgb, ${levelColors[levelIndex]} 72%, #172033))` }}>
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full border-[28px] border-white/10" />
              <div className="relative flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15 sm:size-14"><LevelIcon size={27} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-white/80">Level {levelIndex + 1} · {unlocked ? percent === 100 ? "Complete" : "Unlocked" : "Locked"}</p>
                  <h2 id={`level-${level.id}`} className="mt-1 font-display text-xl font-bold sm:text-2xl">{level.title.replace(/^Level \d+: /, "")}</h2>
                </div>
                <span className="shrink-0 text-sm font-bold">{percent}%</span>
              </div>
              <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-black/20"><div className="h-full rounded-full bg-white" style={{ width: `${percent}%` }} /></div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {groups.flatMap(({ course, lessons }) => lessons.map((lesson) => {
                const CourseIcon = iconMap[course.icon];
                const current = lesson.available && !lesson.complete;
                const href = `/dashboard/lessons/${course.id}/${lesson.id}`;
                const cardClass = `group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border p-5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${current
                  ? "border-brand-primary bg-[linear-gradient(145deg,#f38022,#d65c11)] text-white shadow-[0_16px_34px_-18px_#b94d0a] hover:-translate-y-1 hover:shadow-[0_20px_40px_-18px_#b94d0a]"
                  : lesson.complete
                    ? "border-emerald-500/30 bg-surface hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-lg"
                    : "border-border/70 bg-surface/70 text-muted"}`;
                const content = (
                  <>
                    {current && <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full border-[18px] border-white/10" />}
                    {lesson.complete && <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full border-[16px] border-emerald-500/5" />}
                    <div className="relative flex items-start justify-between gap-3">
                      <span className={`grid size-12 place-items-center rounded-xl ${current ? "bg-white/20 text-white" : lesson.complete ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-foreground/5 text-muted/70"}`}>
                        {lesson.complete ? <Check size={25} strokeWidth={2.5} /> : current ? <Play size={23} fill="currentColor" /> : <CourseIcon size={25} />}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${current ? "bg-white/20 text-white" : lesson.complete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-foreground/5 text-muted"}`}>{lesson.complete ? "Done" : current ? "Up next" : `Lesson ${lesson.number}`}</span>
                    </div>
                    <div className="relative mt-5 flex-1">
                      <p className={`text-xs font-semibold uppercase tracking-wide ${current ? "text-white/80" : "text-muted"}`}>{course.shortTitle || course.title}</p>
                      <h3 className={`mt-2 font-display text-lg font-bold leading-snug ${current ? "text-white" : lesson.complete ? "text-foreground" : "text-foreground/65"}`}>{lesson.title}</h3>
                    </div>
                    <div className={`relative mt-5 flex items-center justify-between text-sm font-bold ${current ? "rounded-xl bg-white px-3 py-2.5 text-[#9a3e00]" : lesson.complete ? "border-t border-border pt-3 text-emerald-700 dark:text-emerald-300" : "border-t border-border/70 pt-3 text-muted"}`}>
                      <span>{current ? "Start lesson" : lesson.complete ? "Review lesson" : "Complete earlier lessons"}</span>
                      {lesson.available ? <ArrowRight size={19} className="shrink-0 transition-transform group-hover:translate-x-1" /> : <LockKeyhole size={18} className="shrink-0" />}
                    </div>
                  </>
                );
                return lesson.available
                  ? <Link key={`${course.id}-${lesson.id}`} href={href} className={cardClass} aria-label={`${current ? "Start" : "Review"} ${lesson.title}`}>{content}</Link>
                  : <div key={`${course.id}-${lesson.id}`} className={cardClass}>{content}</div>;
              }))}
            </div>
          </section>
        );
      }) : null}
    </div>
  );
}
