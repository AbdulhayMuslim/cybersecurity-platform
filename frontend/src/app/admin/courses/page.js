"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons, adminQuizzes } from "@/data/adminDashboard";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import { courseImages } from "@/data/courseImages";

const fields = [
  { name: "title", label: "Course title" },
  { name: "status", label: "Publish status", options: ["Published", "Draft"] },
  { name: "image", label: "Image", type: "image", preview: (course) => courseImages[course?.id] },
];

export default function CoursesPage() {
  const manager = useAdminRecords("courses", adminCourses, fields);
  const lessons = useAdminRecords("content", adminLessons, []).records;
  const quizzes = useAdminRecords("quizzes", adminQuizzes, []).records;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const visibleCourses = manager.records.filter((course) =>
    `${course.title} ${course.category}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || course.status === status)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Courses" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create course</PrimaryButton>}>
      <AdminSearch placeholder="Search courses" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter courses by status" value={status} onChange={setStatus} options={["All statuses", "Published", "Draft"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Course", "Lessons", "Quizzes", "Status", "Actions"]} columnWidths={["36%", "14%", "14%", "18%", "18%"]} centerLastColumn rows={visibleCourses} renderRow={(course) => {
      return <tr key={course._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-2 font-semibold">{course.title}</td><td className="px-5 py-2">{lessons.filter((lesson) => lesson.courseId === course.id || lesson.course === course.title).length}</td><td className="px-5 py-2">{quizzes.filter((quiz) => quiz.courseId === course.id || quiz.course === course.title).length}</td><td className="px-5 py-2"><RecordStatusBadge status={course.status} label={course.title} onToggle={() => manager.toggleStatus(course)} /></td><td className="px-5 py-2"><div className="flex justify-end"><RecordActions record={course} label={course.title} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} />
    {manager.dialogs}
  </div>;
}
