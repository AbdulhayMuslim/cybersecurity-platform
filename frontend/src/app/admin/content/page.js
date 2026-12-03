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
  const manager = useAdminRecords("content", adminLessons, [{ name: "title", label: "Lesson title" }, { name: "course", label: "Course", options: adminCourses.map((item) => item.title) }, { name: "type", label: "Type", options: ["Guide", "Interactive", "Scenario"] }, { name: "status", label: "Status", options: ["Published", "Draft"] }]);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All courses");
  const [type, setType] = useState("All content types");
  const visibleLessons = manager.records.filter((lesson) =>
    `${lesson.title} ${lesson.course} ${lesson.type}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (course === "All courses" || lesson.course === course) &&
    (type === "All content types" || lesson.type === type)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Lesson content" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>New lesson</PrimaryButton>}>
      <AdminSearch placeholder="Search lessons" value={query} onChange={setQuery} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <CustomSelect ariaLabel="Filter lessons by course" value={course} onChange={setCourse} options={["All courses", ...adminCourses.map((course) => course.title)]} className="sm:w-48" />
        <CustomSelect ariaLabel="Filter lessons by type" value={type} onChange={setType} options={["All content types", "Guide", "Interactive", "Scenario"]} className="sm:w-48" />
      </div>
    </AdminToolbar>
    <AdminTable columns={["Lesson", "Course", "Type", "Status", "Actions"]} rows={visibleLessons} renderRow={(lesson) => <tr key={lesson._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4 font-semibold">{lesson.title}</td><td className="px-5 py-4 text-muted">{lesson.course}</td><td className="px-5 py-4">{lesson.type}</td><td className="px-5 py-4"><RecordStatusBadge status={lesson.status} label={lesson.title} onToggle={() => manager.toggleStatus(lesson)} /></td><td className="px-5 py-4"><RecordActions record={lesson} label={lesson.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>} />
    {manager.dialogs}
  </div>;
}
