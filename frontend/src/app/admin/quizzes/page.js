import { MoreHorizontal, Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton, StatusBadge } from "@/components/admin/AdminUI";
import { adminQuizzes } from "@/data/adminDashboard";

export default function QuizzesPage() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Quizzes" />
    <AdminToolbar action={<PrimaryButton icon={Plus}>Create quiz</PrimaryButton>}><AdminSearch placeholder="Search quizzes" /></AdminToolbar>
    <AdminTable columns={["Quiz", "Course", "Questions", "Attempts", "Average score", "Status", ""]} rows={adminQuizzes} renderRow={(quiz) => <tr key={quiz.title} className="hover:bg-background/50"><td className="px-5 py-4 font-semibold">{quiz.title}</td><td className="px-5 py-4 text-muted">{quiz.course}</td><td className="px-5 py-4">{quiz.questions}</td><td className="px-5 py-4">{quiz.attempts}</td><td className="px-5 py-4"><span className="font-semibold">{quiz.average}%</span></td><td className="px-5 py-4"><StatusBadge>{quiz.status}</StatusBadge></td><td className="px-5 py-4"><button type="button" aria-label={`Actions for ${quiz.title}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background"><MoreHorizontal size={18} /></button></td></tr>} />
  </div>;
}
