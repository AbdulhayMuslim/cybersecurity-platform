"use client";

import Link from "next/link";
import { ArrowRight, Layers3 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { adminLevels } from "@/data/adminDashboard";
import { courses, levels } from "@/data/studentLearning";
import { courseProgress, levelProgress, useLearningProgress } from "@/data/learningProgress";

export default function LearningPathPage() {
  const progress = useLearningProgress();
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Learning path" description="Levels group courses for progress tracking. Every course is available from the start; lessons unlock in order." />
    <section className="grid gap-4 lg:grid-cols-3">{adminLevels.map((item, index) => {
      const level = levels[index];
      const value = levelProgress(level, progress);
      return <article key={item.id} className="flex flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><Layers3 size={21} /></span><span className="rounded-full bg-brand-secondary/10 px-3 py-1 text-xs font-semibold text-brand-secondary">Level {item.order}</span></div><h2 className="mt-5 font-display text-xl font-bold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{item.description}</p><div className="mt-5 space-y-3">{level.courseIds.map((id) => { const course = courses.find((entry) => entry.id === id); return course ? <div key={id} className="flex justify-between gap-3 text-sm"><span>{course.title}</span><strong className="shrink-0 tabular-nums">{courseProgress(course, progress)}%</strong></div> : null; })}</div><div className="mt-auto pt-6"><div className="flex justify-between text-xs text-muted"><span>Local learner progress</span><strong>{value}%</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${value}%` }} /></div></div></article>;
    })}</section>
    <Link href="/admin/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline">Manage courses <ArrowRight size={16} /></Link>
  </div>;
}
