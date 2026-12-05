"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminStudents } from "@/data/adminDashboard";
import { courses } from "@/data/studentLearning";
import { courseProgress, lessonComplete, quizResults, useLearningProgress } from "@/data/learningProgress";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import CustomSelect from "@/components/shared/CustomSelect";

export default function StudentsPage() {
  const manager = useAdminRecords("students", adminStudents, [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Inactive"] }]);
  const progress = useLearningProgress();
  const completedLessons = courses.reduce((total, course) => total + course.lessons.filter((lesson) => lessonComplete(course.id, lesson, progress)).length, 0);
  const totalLessons = courses.reduce((total, course) => total + course.lessons.length, 0);
  const overall = totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0;
  const startedCourses = courses.filter((course) => courseProgress(course, progress) > 0 || course.lessons.some((lesson) => progress[`${course.id}/${lesson.id}/steps`] === true)).length;
  const recentAttempt = quizResults(progress)[0];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const visibleStudents = manager.records.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || student.status === status)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Students" description="The local learner preview reflects progress saved in this browser." />
    <AdminToolbar action={<PrimaryButton icon={UserPlus} onClick={manager.create}>Add student</PrimaryButton>}>
      <AdminSearch placeholder="Search students" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter students by status" value={status} onChange={setStatus} options={["All statuses", "Active", "Inactive"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Student", "Courses started", "Lessons complete", "Overall progress", "Last quiz", "Status", "Actions"]} rows={visibleStudents} renderRow={(student) => {
      const local = student.id === "local-student";
      return <tr key={student._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-primary/10 font-bold text-brand-primary">{student.name.split(" ").map((part) => part[0]).join("")}</span><div><p className="font-semibold">{student.name}</p><p className="mt-0.5 text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4">{local ? `${startedCourses}/${courses.length}` : "—"}</td><td className="px-5 py-4">{local ? `${completedLessons}/${totalLessons}` : "—"}</td><td className="px-5 py-4">{local ? <div className="flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${overall}%` }} /></div><span>{overall}%</span></div> : "—"}</td><td className="px-5 py-4 text-muted">{local && recentAttempt?.date ? new Date(recentAttempt.date).toLocaleDateString() : "—"}</td><td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>;
    }} />
    <p className="text-xs text-muted">Additional student records are local placeholders until accounts and progress are stored in a shared backend.</p>
    {manager.dialogs}
  </div>;
}
