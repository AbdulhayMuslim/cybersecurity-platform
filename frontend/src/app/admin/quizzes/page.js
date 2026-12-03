"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminQuizzes } from "@/data/adminDashboard";
import { adminCourses } from "@/data/adminDashboard";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";

export default function QuizzesPage() {
  const manager = useAdminRecords("quizzes", adminQuizzes, [{ name: "title", label: "Quiz title" }, { name: "course", label: "Course", options: adminCourses.map((item) => item.title) }, { name: "questions", label: "Questions", type: "number" }, { name: "status", label: "Status", options: ["Published", "Draft"] }]);
  const [query, setQuery] = useState("");
  const visibleQuizzes = manager.records.filter((quiz) =>
    `${quiz.title} ${quiz.course}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Quizzes" />
    <AdminToolbar action={<PrimaryButton icon={Plus} onClick={manager.create}>Create quiz</PrimaryButton>}><AdminSearch placeholder="Search quizzes" value={query} onChange={setQuery} /></AdminToolbar>
    <AdminTable columns={["Quiz", "Course", "Questions", "Attempts", "Average score", "Status", "Actions"]} rows={visibleQuizzes} renderRow={(quiz) => <tr key={quiz._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4 font-semibold">{quiz.title}</td><td className="px-5 py-4 text-muted">{quiz.course}</td><td className="px-5 py-4">{quiz.questions}</td><td className="px-5 py-4">{quiz.attempts}</td><td className="px-5 py-4"><span className="font-semibold">{quiz.average}%</span></td><td className="px-5 py-4"><RecordStatusBadge status={quiz.status} label={quiz.title} onToggle={() => manager.toggleStatus(quiz)} /></td><td className="px-5 py-4"><RecordActions record={quiz} label={quiz.title} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>} />
    {manager.dialogs}
  </div>;
}
