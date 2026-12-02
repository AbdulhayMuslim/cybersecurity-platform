import { MoreHorizontal, Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton, StatusBadge } from "@/components/admin/AdminUI";
import { adminLessons } from "@/data/adminDashboard";
import CustomSelect from "@/components/shared/CustomSelect";

export default function ContentPage() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Lesson content" />
    <AdminToolbar action={<PrimaryButton icon={Plus}>New lesson</PrimaryButton>}>
      <AdminSearch placeholder="Search lessons" />
      <CustomSelect ariaLabel="Filter lessons by type" options={["All content types", "Guide", "Interactive", "Scenario"]} className="sm:w-48" />
    </AdminToolbar>
    <AdminTable columns={["Lesson", "Course", "Type", "Duration", "Status", ""]} rows={adminLessons} renderRow={(lesson) => <tr key={lesson.title} className="hover:bg-background/50"><td className="px-5 py-4 font-semibold">{lesson.title}</td><td className="px-5 py-4 text-muted">{lesson.course}</td><td className="px-5 py-4">{lesson.type}</td><td className="px-5 py-4">{lesson.duration}</td><td className="px-5 py-4"><StatusBadge>{lesson.status}</StatusBadge></td><td className="px-5 py-4"><button type="button" aria-label={`Actions for ${lesson.title}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background"><MoreHorizontal size={18} /></button></td></tr>} />
  </div>;
}
