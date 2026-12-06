"use client";

import { useState } from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminStudents } from "@/data/adminDashboard";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import CustomSelect from "@/components/shared/CustomSelect";

export default function StudentsPage() {
  const manager = useAdminRecords("students", adminStudents, [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Suspended"] }]);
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
      <CustomSelect subtleFocus ariaLabel="Filter students by status" value={status} onChange={setStatus} options={["All statuses", "Active", "Suspended"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Student", "Status", "Actions"]} columnWidths={["50%", "20%", "30%"]} centerLastColumn rows={visibleStudents} renderRow={(student) => {
      return <tr key={student._recordId} className="hover:bg-foreground/[.06] dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-primary/10 font-bold text-brand-primary">{student.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="truncate font-semibold">{student.name}</p><p className="mt-0.5 truncate text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" disabled aria-label={`Set new password for ${student.name}: unavailable until account management is connected`} title="Set new password requires account management" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted opacity-50"><KeyRound size={16} /></button><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} />
    {manager.dialogs}
  </div>;
}
