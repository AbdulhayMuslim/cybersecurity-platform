"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { courses, levels } from "@/data/studentLearning";
import { courseProgress, levelProgress, levelUnlocked, useLearningProgress } from "@/data/learningProgress";
import { iconMap, PageHeading, ProgressBar } from "./LearningUI";

export default function AchievementsGrid() {
  const progress = useLearningProgress();
  return <div className="space-y-4 lg:space-y-6"><PageHeading title="Achievements & levels" />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{levels.map((level, index) => {
      const unlocked = levelUnlocked(index, progress);
      const percent = levelProgress(level, progress);
      const Icon = iconMap[level.icon];
      return <article key={level.id} className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between"><span className={`grid size-10 place-items-center rounded-xl ${unlocked ? "bg-brand-primary text-white" : "bg-foreground/10 text-muted"}`}><Icon size={20} /></span>{unlocked ? <span className="rounded-full bg-brand-primary/10 px-3 py-1 text-xs font-bold text-brand-primary">{percent === 100 ? "Completed" : "Unlocked"}</span> : <LockKeyhole size={18} className="text-muted" />}</div>
        <h2 className="mt-5 font-display text-lg font-bold">{level.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{level.description}</p>
        <div className="mt-4 space-y-2">{level.courseIds.map((id) => { const course = courses.find((item) => item.id === id); return course ? <div key={id} className="flex justify-between gap-2 text-sm"><span>{unlocked ? <Link className="hover:text-brand-primary hover:underline" href={`/dashboard/lessons#course-${id}`}>{course.title}</Link> : course.title}</span><span className="shrink-0 text-muted">{courseProgress(course, progress)}%</span></div> : null; })}</div>
        <div className="mt-4"><ProgressBar value={percent} color={percent === 100 ? "bg-brand-secondary" : "bg-brand-primary"} label="Level progress" /><p className="mt-2 text-xs font-semibold text-muted">{unlocked ? `${percent}% complete` : "Complete the previous level to unlock"}</p></div>
      </article>;
    })}</section>
  </div>;
}
