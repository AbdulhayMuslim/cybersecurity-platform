"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons } from "@/data/adminDashboard";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";

export default function ContentPage() {
  const manager = useAdminRecords("content", adminLessons, [
    { name: "title", label: "Lesson title" },
    { name: "course", label: "Course", options: adminCourses.map((item) => item.title) },
    { name: "order", label: "Lesson order", type: "number" },
    { name: "steps", label: "Learning steps", type: "number" },
    { name: "status", label: "Status", options: ["Published", "Draft"] },
  ]);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All courses");
  const visibleLessons = manager.records.filter((lesson) =>
    `${lesson.title} ${lesson.course}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (course === "All courses" || lesson.course === course)
  ).sort((a, b) => a.course.localeCompare(b.course) || (a.order || 0) - (b.order || 0));
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Lessons" description="Each course has four ordered lessons. Students complete three short steps before a lesson quiz." />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>New lesson</PrimaryButton>}>
      <AdminSearch placeholder="Search lessons" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter lessons by course" value={course} onChange={setCourse} options={["All courses", ...adminCourses.map((item) => item.title)]} className="sm:w-56" />
    </AdminToolbar>
    <AdminTable columns={["Lesson", "Course", "Order", "Steps", "Quizzes", "Status", "Actions"]} rows={visibleLessons} renderRow={(lesson) => <tr key={lesson._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4 font-semibold">{lesson.title}</td><td className="px-5 py-4 text-muted">{lesson.course}</td><td className="px-5 py-4">{lesson.order ?? "—"}</td><td className="px-5 py-4">{lesson.steps ?? "—"}</td><td className="px-5 py-4">{lesson.quizzes ?? 0}</td><td className="px-5 py-4"><RecordStatusBadge status={lesson.status} label={lesson.title} onToggle={() => manager.toggleStatus(lesson)} /></td><td className="px-5 py-4"><RecordActions record={lesson} label={lesson.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>} />
    <p className="text-xs text-muted">Catalog edits are saved in this browser. Student lessons currently use the bundled catalog.</p>
    {manager.dialogs}
  </div>;
}
