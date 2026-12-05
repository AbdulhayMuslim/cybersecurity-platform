"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminCourses } from "@/data/adminDashboard";
import { getCourse } from "@/data/studentLearning";
import { courseProgress, useLearningProgress } from "@/data/learningProgress";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";

const fields = [{ name: "title", label: "Course title" }, { name: "category", label: "Learning level" }, { name: "status", label: "Status", options: ["Published", "Draft"] }];

export default function CoursesPage() {
  const manager = useAdminRecords("courses", adminCourses, fields);
  const progress = useLearningProgress();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const visibleCourses = manager.records.filter((course) =>
    `${course.title} ${course.category}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || course.status === status)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Courses" description="Five open courses in the student learning path. Lessons unlock in order within each course." />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create course</PrimaryButton>}>
      <AdminSearch placeholder="Search courses" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter courses by status" value={status} onChange={setStatus} options={["All statuses", "Published", "Draft"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Course", "Lessons", "Quizzes", "Local learner progress", "Status", "Actions"]} rows={visibleCourses} renderRow={(course) => {
      const studentCourse = getCourse(course.id);
      const completion = studentCourse ? courseProgress(studentCourse, progress) : null;
      return <tr key={course._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4"><p className="font-semibold">{course.title}</p><p className="mt-1 text-xs text-muted">{course.category}</p></td><td className="px-5 py-4">{course.lessons ?? 0}</td><td className="px-5 py-4">{course.quizzes ?? 0}</td><td className="px-5 py-4">{completion === null ? "—" : <div className="flex items-center gap-2"><div className="h-2 w-20 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${completion}%` }} /></div><span>{completion}%</span></div>}</td><td className="px-5 py-4"><RecordStatusBadge status={course.status} label={course.title} onToggle={() => manager.toggleStatus(course)} /></td><td className="px-5 py-4"><RecordActions record={course} label={course.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>;
    }} />
    <p className="text-xs text-muted">Catalog edits are saved in this browser. Student lessons currently use the bundled catalog.</p>
    {manager.dialogs}
  </div>;
}
