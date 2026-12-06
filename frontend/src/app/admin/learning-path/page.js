"use client";

import Link from "next/link";
import { ArrowRight, Layers3 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons, adminQuizzes, adminLevels } from "@/data/adminDashboard";
import { levels } from "@/data/studentLearning";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";

export default function LearningPathPage() {
  const courses = useAdminRecords("courses", adminCourses, []).records;
  const lessons = useAdminRecords("content", adminLessons, []).records;
  const quizzes = useAdminRecords("quizzes", adminQuizzes, []).records;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Learning path" />
    <section className="grid gap-4 lg:grid-cols-3">{adminLevels.map((level) => {
      const courseIds = levels.find((item) => item.id === level.id)?.courseIds ?? [];
      const levelCourses = courses.filter((course) => courseIds.includes(course.id));
      const levelLessons = lessons.filter((lesson) => levelCourses.some((course) => course.id === lesson.courseId));
      const levelQuizzes = quizzes.filter((quiz) => levelCourses.some((course) => course.id === quiz.courseId));
      return <article key={level.id} className="flex flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><Layers3 size={21} /></span><span className="rounded-full bg-brand-secondary/10 px-3 py-1 text-xs font-semibold text-brand-secondary">Level {level.order}</span></div><h2 className="mt-5 font-display text-xl font-bold">{level.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{level.description}</p><div className="mt-5 space-y-3">{levelCourses.map((course) => <div key={course._recordId} className="flex justify-between gap-3 text-sm"><span>{course.title}</span><span className="shrink-0 text-muted">{course.status}</span></div>)}</div><div className="mt-auto border-t border-border pt-4 text-xs text-muted">{levelCourses.length} courses · {levelLessons.length} lessons · {levelQuizzes.length} quizzes</div></article>;
    })}</section>
    <Link href="/admin/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline">Manage courses <ArrowRight size={16} /></Link>
  </div>;
}
