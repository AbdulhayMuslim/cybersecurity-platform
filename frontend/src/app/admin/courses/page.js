"use client";

import AppButton from "@/components/shared/AppButton";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, Plus } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import SearchField from "@/components/shared/SearchField";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import RecordOverview from "@/components/admin/records/RecordOverview";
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

function CourseOverviewDialog({ row, onClose, onEdit, onDelete }) {
  const { course, lessonCount, quizCount } = row;
  return <RecordOverview record={course} kind="course" onClose={onClose} onEdit={onEdit} onDelete={onDelete}>
    <CourseThumbnail course={course} className="aspect-[16/9] w-full" />
    <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
      <div className="col-span-2 rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Publish status</dt><dd className="mt-1 font-semibold">{course.status}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Lessons</dt><dd className="mt-1 font-semibold tabular-nums">{lessonCount}</dd></div>
      <div className="rounded-xl bg-gray-100 p-3 dark:bg-background"><dt className="text-xs text-muted">Quizzes</dt><dd className="mt-1 font-semibold tabular-nums">{quizCount}</dd></div>
    </dl>
  </RecordOverview>;
}

export default function CoursesPage() {
  const manager = useAdminRecords("courses", fields);
  const lessonRecords = useAdminRecords("content", []);
  const quizRecords = useAdminRecords("quizzes", []);
  const lessons = lessonRecords.records;
  const quizzes = quizRecords.records;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [overview, setOverview] = useState(null);
  const activeOverview = overview && manager.records.some((course) => course._recordId === overview.course._recordId) ? overview : null;
  const visibleCourses = manager.records.filter((course) =>
    course.title.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || course.status === status)
  );
  const { page, totalPages, pageItems, setCurrentPage, resetPage } = useResponsivePagination(visibleCourses);
  const courseRows = pageItems.map((course) => ({
    course,
    lessonCount: lessons.filter((lesson) => lesson.courseId === course.id || lesson.course === course.title).length,
    quizCount: quizzes.filter((quiz) => quiz.courseId === course.id || quiz.course === course.title).length,
  }));
  if (!manager.loaded || !lessonRecords.loaded || !quizRecords.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Courses" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create course</PrimaryButton>}>
      <SearchField placeholder="Search courses" value={query} onChange={(value) => { setQuery(value); resetPage(); }} />
      <CustomSelect subtleFocus ariaLabel="Filter courses by status" value={status} onChange={(value) => { setStatus(value); resetPage(); }} options={["All statuses", "Published", "Draft"]} className="sm:w-44" />
    </AdminToolbar>
    <section aria-label="Course records" className="grid gap-3 md:grid-cols-2 lg:hidden">
      {courseRows.length ? courseRows.map((row) => <article key={row.course._recordId} className="group relative flex min-h-36 min-w-0 items-start gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[0_8px_24px_rgb(20_20_20_/.04)] transition-colors hover:border-brand-primary/50 sm:p-4">
        <AppButton type="button" onClick={() => setOverview(row)} aria-label={`View ${row.course.title} overview`} className="absolute inset-0 z-10 rounded-2xl focus-visible:shadow-[inset_0_0_0_2px_rgb(243_128_34_/.5)]" />
        <div className="pointer-events-none relative z-20 flex min-w-0 flex-1 flex-col items-start justify-center gap-2.5 self-stretch">
          <h2 title={row.course.title} className="line-clamp-2 w-full break-words font-display text-base font-semibold leading-snug text-foreground sm:text-lg md:text-base min-[880px]:text-lg">{row.course.title}</h2>
          <div className="pointer-events-auto"><RecordStatusBadge large status={row.course.status} label={row.course.title} onToggle={() => manager.toggleStatus(row.course)} /></div>
          <p className="whitespace-nowrap text-xs font-medium text-muted min-[380px]:text-sm md:text-xs min-[880px]:text-sm">{row.lessonCount} {row.lessonCount === 1 ? "Lesson" : "Lessons"} · {row.quizCount} {row.quizCount === 1 ? "Quiz" : "Quizzes"}</p>
        </div>
        <div className="relative z-20 flex shrink-0 flex-col items-end justify-between gap-3 self-stretch" aria-label={`Actions for ${row.course.title}`}>
          <CourseThumbnail course={row.course} className="size-[4.75rem]" />
          <RecordActions record={row.course} label={row.course.title} onEdit={manager.edit} onDelete={manager.remove} />
        </div>
      </article>) : <p className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted">No records found.</p>}
    </section>
    <div className="hidden lg:block"><AdminTable columns={["Course", "Lessons", "Quizzes", "Status", "Actions"]} columnWidths={["36%", "14%", "14%", "18%", "18%"]} centerLastColumn rows={courseRows} renderRow={(row) => {
      const { course, lessonCount, quizCount } = row;
      return <tr key={course._recordId} onClick={() => setOverview(row)} className="cursor-pointer hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-2 font-semibold"><AppButton type="button" onClick={(event) => { event.stopPropagation(); setOverview(row); }} aria-label={`View ${course.title} overview`} className="flex items-center gap-3 rounded-xl text-left focus-visible:shadow-[0_0_0_2px_rgb(243_128_34_/.35)]"><CourseThumbnail course={course} className="size-14" /><span className="min-w-0 break-words">{course.title}</span></AppButton></td><td className="px-5 py-2">{lessonCount}</td><td className="px-5 py-2">{quizCount}</td><td className="px-5 py-2"><RecordStatusBadge status={course.status} label={course.title} onToggle={() => manager.toggleStatus(course)} /></td><td className="px-5 py-2"><div className="flex justify-end" onClick={(event) => event.stopPropagation()}><RecordActions record={course} label={course.title} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} /></div>
    <DashboardPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} label="Course pages" />
    {activeOverview && <CourseOverviewDialog row={activeOverview} onClose={() => setOverview(null)} onEdit={manager.edit} onDelete={manager.remove} />}
    {manager.dialogs}
  </div>;
}
