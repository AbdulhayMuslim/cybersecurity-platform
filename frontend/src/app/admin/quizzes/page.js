"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminCourses, adminLessons, adminQuizzes } from "@/data/adminDashboard";
import { quizResults, useLearningProgress } from "@/data/learningProgress";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";

export default function QuizzesPage() {
  const manager = useAdminRecords("quizzes", adminQuizzes, [
    { name: "title", label: "Quiz title" },
    { name: "course", label: "Course", options: adminCourses.map((item) => item.title) },
    { name: "lesson", label: "Lesson", options: adminLessons.map((item) => item.title) },
    { name: "questions", label: "Questions", type: "number" },
    { name: "passingScore", label: "Passing score (%)", type: "number" },
    { name: "status", label: "Status", options: ["Published", "Draft"] },
  ]);
  const progress = useLearningProgress();
  const attempts = quizResults(progress);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All courses");
  const visibleQuizzes = manager.records.filter((quiz) =>
    `${quiz.title} ${quiz.course} ${quiz.lesson}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (course === "All courses" || quiz.course === course)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Quizzes" description="Every lesson ends with a knowledge check. Students need at least 80% to unlock the next lesson." />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create quiz</PrimaryButton>}>
      <AdminSearch placeholder="Search quizzes" value={query} onChange={setQuery} />
      <CustomSelect ariaLabel="Filter quizzes by course" value={course} onChange={setCourse} options={["All courses", ...adminCourses.map((item) => item.title)]} className="sm:w-56" />
    </AdminToolbar>
    <AdminTable columns={["Quiz", "Course / lesson", "Questions", "Pass mark", "Local attempts", "Local average", "Status", "Actions"]} rows={visibleQuizzes} renderRow={(quiz) => {
      const quizAttempts = attempts.filter((item) => item.key === quiz.id);
      const average = quizAttempts.length ? Math.round(quizAttempts.reduce((sum, item) => sum + item.score, 0) / quizAttempts.length) : null;
      return <tr key={quiz._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4 font-semibold">{quiz.title}</td><td className="px-5 py-4"><p>{quiz.course}</p><p className="mt-1 text-xs text-muted">{quiz.lesson || "—"}</p></td><td className="px-5 py-4">{quiz.questions ?? 0}</td><td className="px-5 py-4">{quiz.passingScore ?? 80}%</td><td className="px-5 py-4">{quizAttempts.length}</td><td className="px-5 py-4">{average === null ? "—" : `${average}%`}</td><td className="px-5 py-4"><RecordStatusBadge status={quiz.status} label={quiz.title} onToggle={() => manager.toggleStatus(quiz)} /></td><td className="px-5 py-4"><RecordActions record={quiz} label={quiz.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>;
    }} />
    <p className="text-xs text-muted">Quiz attempts shown here come from this browser. Catalog edits are local and do not yet change student quizzes.</p>
    {manager.dialogs}
  </div>;
}
