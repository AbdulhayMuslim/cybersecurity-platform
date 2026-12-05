"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, LockKeyhole, Play, Search } from "lucide-react";
import { levels } from "@/data/studentLearning";
import { courseUnlocked, lessonComplete, levelProgress, levelUnlocked, useLearningProgress } from "@/data/learningProgress";
import { iconMap, PageHeading } from "./LearningUI";

const filters = ["All", "In progress", "Completed", "Not started"];
const levelColors = ["#d96d12", "#315da8", "#8651b5"];

export default function LessonsLibrary({ courses }) {
  const progress = useLearningProgress();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();

  const visibleLevels = levels.map((level, levelIndex) => {
    const matchesLevel = `${level.title} ${level.description}`.toLowerCase().includes(search);
    const groups = level.courseIds.map((id) => {
      const course = courses.find((item) => item.id === id);
      if (!course) return null;
      const unlocked = courseUnlocked(course.id, progress);
      const matchesCourse = `${course.title} ${course.description}`.toLowerCase().includes(search);
      const lessons = course.lessons.map((lesson, index) => {
        const complete = lessonComplete(course.id, lesson, progress);
        const available = unlocked && course.lessons.slice(0, index).every((previous) => lessonComplete(course.id, previous, progress));
        return { ...lesson, complete, available, number: index + 1, status: complete ? "Completed" : available ? "In progress" : "Not started" };
      }).filter((lesson) =>
        (!search || matchesLevel || matchesCourse || `${lesson.title} ${lesson.description}`.toLowerCase().includes(search)) &&
        (filter === "All" || filter === lesson.status)
      );
      return lessons.length ? { course, lessons } : null;
    }).filter(Boolean);
    return groups.length ? { level, levelIndex, groups } : null;
  }).filter(Boolean);

  return (
    <div className="space-y-5 lg:space-y-7">
      <PageHeading title="My courses" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Lessons</h1>
          <p className="mt-1 text-sm text-muted">Follow the path, one lesson at a time.</p>
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search lessons</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={19} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lessons" className="min-h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm outline-none focus:border-brand-primary" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter lessons">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}
            className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors ${filter === item ? "bg-brand-primary text-white" : "border border-border bg-surface text-muted hover:border-brand-primary hover:text-brand-primary"}`}>
            {item}
          </button>
        ))}
      </div>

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
      }) : <section className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center"><h2 className="font-display text-xl font-bold">No lessons found</h2><p className="mt-2 text-sm text-muted">Try another search or filter.</p></section>}
    </div>
  );
}
