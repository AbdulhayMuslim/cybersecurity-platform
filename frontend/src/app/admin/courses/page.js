"use client";

import AppButton from "@/components/shared/AppButton";

import { useState } from "react";
import Image from "next/image";
import { GripVertical, ImageIcon, Plus } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import SearchField from "@/components/shared/SearchField";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import { courseImages } from "@/data/courseImages";
import DashboardPagination from "@/components/shared/DashboardPagination";
import useResponsivePagination from "@/hooks/useResponsivePagination";

const fields = [
  { name: "title", label: "Course title" },
  { name: "status", label: "Publish status", options: ["Published", "Draft"] },
  { name: "image", label: "Image", type: "image", preview: (course) => courseImages[course?.id] },
];

function CourseThumbnail({ course, className = "" }) {
  const image = course.image === undefined ? courseImages[course.id] : course.image;
  return <div className={`relative shrink-0 overflow-hidden rounded-xl border border-border bg-background ${className}`}>
    {image ? <Image src={image} alt="" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 4rem" unoptimized={image.startsWith("data:")} className="object-cover" /> : <div className="grid size-full place-items-center text-muted"><ImageIcon size={24} aria-hidden="true" /></div>}
  </div>;
}

export default function CoursesPage() {
  const manager = useAdminRecords("courses", fields);
  const lessonRecords = useAdminRecords("content", []);
  const quizRecords = useAdminRecords("quizzes", []);
  const lessons = lessonRecords.records;
  const quizzes = quizRecords.records;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const visibleCourses = manager.records.filter((course) =>
    course.title.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || course.status === status)
  ).sort((a, b) => (a.order || 0) - (b.order || 0));
  const { page, totalPages, pageItems, setCurrentPage, resetPage } = useResponsivePagination(visibleCourses);
  const courseRows = pageItems.map((course) => ({
    course,
    lessonCount: lessons.filter((lesson) => lesson.courseId === course.id || lesson.course === course.title).length,
    questionCount: quizzes.filter((quiz) => quiz.courseId === course.id || quiz.course === course.title).reduce((total, quiz) => total + (quiz.questions ?? 0), 0),
  }));
  const dropCourse = (target, sourceId) => {
    const source = manager.records.find((course) => course._recordId === sourceId);
    if (source) manager.reorder(source, target);
    setDraggedId(null);
    setDropTargetId(null);
  };
  if (!manager.loaded || !lessonRecords.loaded || !quizRecords.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Courses" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create course</PrimaryButton>}>
      <SearchField placeholder="Search courses" value={query} onChange={(value) => { setQuery(value); resetPage(); }} />
      <CustomSelect subtleFocus ariaLabel="Filter courses by status" value={status} onChange={(value) => { setStatus(value); resetPage(); }} options={["All statuses", "Published", "Draft"]} className="sm:w-44" />
    </AdminToolbar>
    <section aria-label="Course records" className="grid gap-3 md:grid-cols-2 lg:hidden">
      {courseRows.length ? courseRows.map((row) => <article key={row.course._recordId} className="flex min-h-36 min-w-0 items-start gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[0_8px_24px_rgb(20_20_20_/.04)] sm:p-4">
        <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-2.5 self-stretch">
          <h2 title={row.course.title} className="line-clamp-2 w-full break-words font-display text-base font-semibold leading-snug text-foreground sm:text-lg md:text-base min-[880px]:text-lg">{row.course.title}</h2>
          <RecordStatusBadge large status={row.course.status} label={row.course.title} onToggle={() => manager.toggleStatus(row.course)} />
          <p className="whitespace-nowrap text-xs font-medium text-muted min-[380px]:text-sm md:text-xs min-[880px]:text-sm">{row.lessonCount} {row.lessonCount === 1 ? "Lesson" : "Lessons"} · {row.questionCount} {row.questionCount === 1 ? "Question" : "Questions"} · Order {row.course.order}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end justify-between gap-3 self-stretch" aria-label={`Actions for ${row.course.title}`}>
          <CourseThumbnail course={row.course} className="size-[4.75rem]" />
          <RecordActions record={row.course} label={row.course.title} onEdit={manager.edit} onDelete={manager.remove} />
        </div>
      </article>) : <p className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted">No records found.</p>}
    </section>
    <div className="hidden lg:block"><AdminTable columns={["Course", "Order", "Lessons", "Questions", "Status", "Actions"]} columnWidths={["30%", "10%", "12%", "12%", "18%", "18%"]} centerLastColumn rows={courseRows} renderRow={(row) => {
      const { course, lessonCount, questionCount } = row;
      return <tr key={course._recordId} onDragOver={(event) => { if (draggedId) { event.preventDefault(); setDropTargetId(course._recordId); } }} onDrop={(event) => { event.preventDefault(); dropCourse(course, event.dataTransfer.getData("text/plain")); }} className={`hover:bg-foreground/[.06] dark:hover:bg-background/50 ${dropTargetId === course._recordId && draggedId !== course._recordId ? "bg-brand-primary/10" : ""}`}><td className="px-5 py-2 font-semibold"><div className="flex items-center gap-3"><CourseThumbnail course={course} className="size-14" /><span className="min-w-0 break-words">{course.title}</span></div></td><td className="px-5 py-2"><div className="flex items-center gap-1"><AppButton type="button" draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", course._recordId); setDraggedId(course._recordId); }} onDragEnd={() => { setDraggedId(null); setDropTargetId(null); }} aria-label={`Drag to reorder ${course.title}`} className="grid size-8 cursor-grab place-items-center rounded-lg border border-border text-muted active:cursor-grabbing"><GripVertical size={16} /></AppButton><span className="min-w-5 text-center tabular-nums">{course.order ?? "—"}</span></div></td><td className="px-5 py-2">{lessonCount}</td><td className="px-5 py-2">{questionCount}</td><td className="px-5 py-2"><RecordStatusBadge status={course.status} label={course.title} onToggle={() => manager.toggleStatus(course)} /></td><td className="px-5 py-2"><div className="flex justify-end"><RecordActions record={course} label={course.title} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} /></div>
    <DashboardPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} label="Course pages" />
    {manager.dialogs}
  </div>;
}
