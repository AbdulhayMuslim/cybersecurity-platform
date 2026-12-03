"use client";

import { useState } from "react";
import { Upload, UserPlus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminStudents } from "@/data/adminDashboard";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import CustomSelect from "@/components/shared/CustomSelect";

export default function StudentsPage() {
  const manager = useAdminRecords("students", adminStudents, [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Inactive"] }]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const visibleStudents = manager.records.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || student.status === status)
  );
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Students" />
    <AdminToolbar action={<PrimaryButton icon={UserPlus} onClick={manager.create}>Add student</PrimaryButton>}>
      <AdminSearch placeholder="Search students" value={query} onChange={setQuery} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <CustomSelect ariaLabel="Filter students by status" value={status} onChange={setStatus} options={["All statuses", "Active", "Inactive"]} className="sm:w-44" />
        <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:border-brand-primary hover:text-brand-primary"><Upload size={17} />Export</button>
      </div>
    </AdminToolbar>
    <AdminTable columns={["Student", "Courses", "Progress", "Last active", "Status", "Actions"]} rows={visibleStudents} renderRow={(student) => <tr key={student._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-primary/10 font-bold text-brand-primary">{student.name.split(" ").map(part => part[0]).join("")}</span><div><p className="font-semibold">{student.name}</p><p className="mt-0.5 text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4">{student.courses}</td><td className="px-5 py-4"><div className="flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary" style={{ width: `${student.progress}%` }} /></div><span>{student.progress}%</span></div></td><td className="px-5 py-4 text-muted">{student.lastActive}</td><td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></td></tr>} />
    {manager.dialogs}
  </div>;
}
