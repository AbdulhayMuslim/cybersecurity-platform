"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons, adminQuizzes } from "@/data/adminDashboard";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";

export default function QuizzesPage() {
  const courses = useAdminRecords("courses", adminCourses, []).records;
  const lessons = useAdminRecords("content", adminLessons, []).records;
  const manager = useAdminRecords("quizzes", adminQuizzes, [
    { name: "title", label: "Quiz title" },
    { name: "course", label: "Course", options: courses.map((item) => item.title) },
    { name: "lesson", label: "Lesson", options: lessons.map((item) => item.title) },
    { name: "questions", label: "Questions", type: "number" },
    { name: "passingScore", label: "Passing score (%)", type: "number" },
    { name: "status", label: "Status", options: ["Published", "Draft"] },
  ]);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All courses");
  const visibleQuizzes = manager.records.filter((quiz) =>
    `${quiz.title} ${quiz.course} ${quiz.lesson}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (course === "All courses" || quiz.course === course)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Quizzes" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create quiz</PrimaryButton>}>
      <AdminSearch placeholder="Search quizzes" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter quizzes by course" value={course} onChange={setCourse} options={["All courses", ...courses.map((item) => item.title)]} className="sm:w-56" />
    </AdminToolbar>
    <AdminTable columns={["Quiz", "Course / lesson", "Questions", "Pass mark", "Status", "Actions"]} rows={visibleQuizzes} renderRow={(quiz) => {
      return <tr key={quiz._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4 font-semibold">{quiz.title}</td><td className="px-5 py-4"><p>{quiz.course}</p><p className="mt-1 text-xs text-muted">{quiz.lesson || "—"}</p></td><td className="px-5 py-4">{quiz.questions ?? 0}</td><td className="px-5 py-4">{quiz.passingScore ?? 80}%</td><td className="px-5 py-4"><RecordStatusBadge status={quiz.status} label={quiz.title} onToggle={() => manager.toggleStatus(quiz)} /></td><td className="px-5 py-4"><RecordActions record={quiz} label={quiz.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>;
    }} />
    <p className="text-xs text-muted">Changes here update the admin catalog. Student quizzes do not use these edits yet.</p>
    {manager.dialogs}
  </div>;
}
