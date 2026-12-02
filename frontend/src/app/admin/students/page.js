import { Download, MoreHorizontal, UserPlus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton, StatusBadge } from "@/components/admin/AdminUI";
import { adminStudents } from "@/data/adminDashboard";

export default function StudentsPage() {
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Students" />
    <AdminToolbar action={<PrimaryButton icon={UserPlus}>Add student</PrimaryButton>}>
      <AdminSearch placeholder="Search students" />
      <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:border-brand-primary hover:text-brand-primary"><Download size={17} />Export</button>
    </AdminToolbar>
    <AdminTable columns={["Student", "Courses", "Progress", "Last active", "Status", ""]} rows={adminStudents} renderRow={(student) => <tr key={student.email} className="hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-primary/10 font-bold text-brand-primary">{student.name.split(" ").map(part => part[0]).join("")}</span><div><p className="font-semibold">{student.name}</p><p className="mt-0.5 text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4">{student.courses}</td><td className="px-5 py-4"><div className="flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${student.progress}%` }} /></div><span>{student.progress}%</span></div></td><td className="px-5 py-4 text-muted">{student.lastActive}</td><td className="px-5 py-4"><StatusBadge>{student.status}</StatusBadge></td><td className="px-5 py-4"><button type="button" aria-label={`Actions for ${student.name}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background"><MoreHorizontal size={18} /></button></td></tr>} />
  </div>;
}
