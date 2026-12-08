"use client";

import AppButton from "@/components/shared/AppButton";

import { useState } from "react";
import Image from "next/image";
import { GripVertical, ImageIcon, Plus } from "lucide-react";
import { AdminPageHeader, AdminTable, PrimaryButton } from "@/components/admin/AdminUI";
import { courseImages } from "@/data/courseImages";
import SearchField from "@/components/shared/SearchField";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import RecordOverview from "@/components/admin/records/RecordOverview";
import LessonRecordEditor from "@/components/admin/records/LessonRecordEditor";
import DashboardPagination from "@/components/shared/DashboardPagination";
import useResponsivePagination from "@/hooks/useResponsivePagination";

function lessonImage(lesson, courses) {
  if (lesson?.image) return lesson.image;
  const course = courses.find((item) => item.id === lesson?.courseId || item.title === lesson?.course);
  return course?.image || courseImages[course?.id];
}

function LessonThumbnail({ lesson, courses, className = "" }) {
  const image = lessonImage(lesson, courses);
  return <div className={`relative shrink-0 overflow-hidden rounded-xl border border-border bg-background ${className}`}>
    {image ? <Image src={image} alt="" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 4rem" unoptimized={image.startsWith("data:")} className="object-cover" /> : <div className="grid size-full place-items-center text-muted"><ImageIcon size={24} aria-hidden="true" /></div>}
  </div>;
}

function LessonOverviewDialog({ lesson, courses, quizCount, onClose, onEdit, onDelete }) {
  return <RecordOverview record={lesson} kind="lesson" onClose={onClose} onEdit={onEdit} onDelete={onDelete}>
    <LessonThumbnail lesson={lesson} courses={courses} className="aspect-[16/9] w-full" />
    <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
      <div className="col-span-2 rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Course</dt><dd className="mt-1 font-semibold">{lesson.course}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Publish status</dt><dd className="mt-1 font-semibold">{lesson.status}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Order</dt><dd className="mt-1 font-semibold tabular-nums">{lesson.order ?? "—"}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Learning steps</dt><dd className="mt-1 font-semibold tabular-nums">{lesson.steps ?? "—"}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Quizzes</dt><dd className="mt-1 font-semibold tabular-nums">{quizCount}</dd></div>
    </dl>
  </RecordOverview>;
}

export default function ContentPage() {
  const courseManager = useAdminRecords("courses", []);
  const courses = courseManager.records;
  const quizManager = useAdminRecords("quizzes", []);
  const quizzes = quizManager.records;
  const manager = useAdminRecords("content", [
    { name: "title", label: "Lesson title" },
    { name: "course", label: "Course", courses, quizRecords: quizzes, saveQuizzes: quizManager.replaceForLesson, options: courses.map((item) => item.title) },
    { name: "status", label: "Publish status", options: ["Published", "Draft"] },
    { name: "image", label: "Image", type: "image", preview: (lesson) => lessonImage(lesson, courses) },
  ], LessonRecordEditor);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All courses");
  const [status, setStatus] = useState("All statuses");
  const [overview, setOverview] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const activeOverview = overview && manager.records.find((lesson) => lesson._recordId === overview._recordId);
  const visibleLessons = manager.records.filter((lesson) =>
    `${lesson.title} ${lesson.course}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (course === "All courses" || lesson.course === course) &&
    (status === "All statuses" || lesson.status === status)
  ).sort((a, b) => a.course.localeCompare(b.course) || (a.order || 0) - (b.order || 0));
  const { page, totalPages, pageItems, setCurrentPage, resetPage } = useResponsivePagination(visibleLessons);
  const quizCount = (lesson) => quizzes.filter((quiz) => (quiz.lessonId && lesson.id === `${quiz.courseId}/${quiz.lessonId}`) || (quiz.lesson === lesson.title && quiz.course === lesson.course)).length;
  const dropLesson = (target, sourceId) => {
    const source = manager.records.find((item) => item._recordId === sourceId);
    if (source) manager.reorder(source, target);
    setDraggedId(null);
    setDropTargetId(null);
  };
  if (!courseManager.loaded || !quizManager.loaded || !manager.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Lessons" />
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <SearchField placeholder="Search lessons" value={query} onChange={(value) => { setQuery(value); resetPage(); }} />
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"><CustomSelect subtleFocus ariaLabel="Filter lessons by course" value={course} onChange={(value) => { setCourse(value); resetPage(); }} options={["All courses", ...courses.map((item) => item.title)]} className="sm:w-56" /><CustomSelect subtleFocus ariaLabel="Filter lessons by publish status" value={status} onChange={(value) => { setStatus(value); resetPage(); }} options={["All statuses", "Published", "Draft"]} className="sm:w-44" /><PrimaryButton icon={Plus} onClick={manager.create}>New lesson</PrimaryButton></div>
    </div>
    <section aria-label="Lesson records" className="grid gap-3 md:grid-cols-2 lg:hidden">
      {pageItems.length ? pageItems.map((lesson) => <article key={lesson._recordId} className="group relative flex min-h-36 min-w-0 items-start gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[0_8px_24px_rgb(20_20_20_/.04)] transition-colors hover:border-brand-primary/50 sm:p-4">
        <AppButton type="button" onClick={() => setOverview(lesson)} aria-label={`View ${lesson.title} overview`} className="absolute inset-0 z-10 rounded-2xl focus-visible:shadow-[inset_0_0_0_2px_rgb(243_128_34_/.5)]" />
        <div className="pointer-events-none relative z-20 flex min-w-0 flex-1 flex-col items-start justify-center gap-2.5 self-stretch">
          <h2 title={lesson.title} className="line-clamp-2 w-full break-words font-display text-base font-semibold leading-snug text-foreground sm:text-lg md:text-base min-[880px]:text-lg">{lesson.title}</h2>
          <p className="w-full truncate text-xs text-muted" title={lesson.course}>{lesson.course}</p>
          <div className="pointer-events-auto"><RecordStatusBadge large status={lesson.status} label={lesson.title} onToggle={() => manager.toggleStatus(lesson)} /></div>
          <p className="whitespace-nowrap text-xs font-medium text-muted min-[380px]:text-sm md:text-xs min-[880px]:text-sm">{lesson.steps ?? 0} Steps · {quizCount(lesson)} {quizCount(lesson) === 1 ? "Quiz" : "Quizzes"} · Order {lesson.order}</p>
        </div>
        <div className="relative z-20 flex shrink-0 flex-col items-end justify-between gap-3 self-stretch" aria-label={`Actions for ${lesson.title}`}><LessonThumbnail lesson={lesson} courses={courses} className="size-[4.75rem]" /><RecordActions record={lesson} label={lesson.title} onEdit={manager.edit} onDelete={manager.remove} /></div>
      </article>) : <p className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted">No records found.</p>}
    </section>
    <div className="hidden lg:block"><AdminTable columns={["Lesson", "Course", "Order", "Steps", "Quizzes", "Status", "Actions"]} rows={pageItems} centerLastColumn renderRow={(lesson) => <tr key={lesson._recordId} onClick={() => setOverview(lesson)} onDragOver={(event) => { if (manager.records.some((item) => item._recordId === draggedId && item.course === lesson.course)) { event.preventDefault(); setDropTargetId(lesson._recordId); } }} onDrop={(event) => { event.preventDefault(); dropLesson(lesson, event.dataTransfer.getData("text/plain")); }} className={`cursor-pointer hover:bg-foreground/[.06] dark:hover:bg-background/50 ${dropTargetId === lesson._recordId && draggedId !== lesson._recordId ? "bg-brand-primary/10" : ""}`}><td className="px-5 py-2 font-semibold"><AppButton type="button" onClick={(event) => { event.stopPropagation(); setOverview(lesson); }} aria-label={`View ${lesson.title} overview`} className="flex items-center gap-3 rounded-xl text-left focus-visible:shadow-[0_0_0_2px_rgb(243_128_34_/.35)]"><LessonThumbnail lesson={lesson} courses={courses} className="size-14" /><span className="min-w-0 break-words">{lesson.title}</span></AppButton></td><td className="px-5 py-2 text-muted">{lesson.course}</td><td className="px-5 py-2"><div className="flex items-center gap-1"><AppButton type="button" draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", lesson._recordId); setDraggedId(lesson._recordId); }} onDragEnd={() => { setDraggedId(null); setDropTargetId(null); }} onClick={(event) => event.stopPropagation()} aria-label={`Drag to reorder ${lesson.title}`} className="grid size-8 cursor-grab place-items-center rounded-lg border border-border text-muted active:cursor-grabbing"><GripVertical size={16} /></AppButton><span className="min-w-5 text-center tabular-nums">{lesson.order ?? "—"}</span></div></td><td className="px-5 py-2">{lesson.steps ?? "—"}</td><td className="px-5 py-2">{quizCount(lesson)}</td><td className="px-5 py-2"><RecordStatusBadge status={lesson.status} label={lesson.title} onToggle={() => manager.toggleStatus(lesson)} /></td><td className="px-5 py-2"><div className="flex justify-end" onClick={(event) => event.stopPropagation()}><RecordActions record={lesson} label={lesson.title} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>} /></div>
    <DashboardPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} label="Lesson pages" />
    {activeOverview && <LessonOverviewDialog lesson={activeOverview} courses={courses} quizCount={quizCount(activeOverview)} onClose={() => setOverview(null)} onEdit={manager.edit} onDelete={manager.remove} />}
    {manager.dialogs}
  </div>;
}
