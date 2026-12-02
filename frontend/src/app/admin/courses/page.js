import { MoreHorizontal, Plus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton, StatusBadge } from "@/components/admin/AdminUI";
import { adminCourses } from "@/data/adminDashboard";
import CustomSelect from "@/components/shared/CustomSelect";

export default function CoursesPage() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Courses" />
    <AdminToolbar action={<PrimaryButton icon={Plus}>Create course</PrimaryButton>}>
      <AdminSearch placeholder="Search courses" />
      <CustomSelect ariaLabel="Filter courses by status" options={["All statuses", "Published", "Review", "Draft"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Course", "Lessons", "Students", "Completion", "Status", "Updated", ""]} rows={adminCourses} renderRow={(course) => <tr key={course.id} className="hover:bg-background/50"><td className="px-5 py-4"><p className="font-semibold">{course.title}</p><p className="mt-1 text-xs text-muted">{course.category}</p></td><td className="px-5 py-4">{course.lessons}</td><td className="px-5 py-4">{course.students}</td><td className="px-5 py-4"><div className="flex items-center gap-2"><div className="h-2 w-20 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${course.completion}%` }} /></div><span>{course.completion}%</span></div></td><td className="px-5 py-4"><StatusBadge>{course.status}</StatusBadge></td><td className="px-5 py-4 text-muted">{course.updated}</td><td className="px-5 py-4"><button type="button" aria-label={`Actions for ${course.title}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background hover:text-foreground"><MoreHorizontal size={18} /></button></td></tr>} />
  </div>;
}
