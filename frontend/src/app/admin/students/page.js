"use client";

import { recordsApi } from "@/services/api";
import { toast } from "sonner";

import { useEffect, useState } from "react";
import Image from "next/image";
import { KeyRound, UserPlus, X } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import CustomSelect from "@/components/shared/CustomSelect";
import Modal from "@/components/admin/records/Modal";
import StudentOverviewModal from "@/components/admin/StudentOverviewModal";

export default function StudentsPage() {
  const manager = useAdminRecords("students", [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Suspended"] }]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [passwordStudent, setPasswordStudent] = useState(null);
  const [overviewStudent, setOverviewStudent] = useState(null);
  const [selectedProgress, setSelectedProgress] = useState(null);
  useEffect(() => {
    if (!overviewStudent) return;
    let active = true;
    const refresh = () => recordsApi.studentProgress(overviewStudent).then(({ progress }) => { if (active) setSelectedProgress(progress); }).catch(() => { if (active) setSelectedProgress(null); });
    refresh();
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 4000);
    window.addEventListener("focus", refresh);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [overviewStudent]);
  const students = manager.records;
  const visibleStudents = students.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || student.status === status)
  );
  const selectedStudent = students.find((student) => student._recordId === overviewStudent);
  if (!manager.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Students" />
    <AdminToolbar action={<PrimaryButton icon={UserPlus} onClick={manager.create}>Add student</PrimaryButton>}>
      <AdminSearch placeholder="Search students" value={query} onChange={setQuery} />
      <CustomSelect subtleFocus ariaLabel="Filter students by status" value={status} onChange={setStatus} options={["All statuses", "Active", "Suspended"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Student", "Completed lessons", "Average score", "Status", "Actions"]} columnWidths={["27%", "18%", "18%", "15%", "22%"]} centerLastColumn rows={visibleStudents} renderRow={(student) => {
      return <tr key={student._recordId} tabIndex={0} aria-label={`View overview for ${student.name}`} onClick={(event) => { if (!event.target.closest("button")) setOverviewStudent(student._recordId); }} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOverviewStudent(student._recordId); } }} className="cursor-pointer hover:bg-foreground/[.06] focus-visible:bg-brand-primary/10 dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary/10 font-bold text-brand-primary">{student.avatarUrl ? <Image src={student.avatarUrl} alt="" width={40} height={40} unoptimized className="size-full object-cover" /> : student.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="truncate font-semibold">{student.name}</p><p className="mt-0.5 truncate text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4 font-semibold tabular-nums">{student.completedLessons ?? "—"}</td><td className="px-5 py-4 font-semibold tabular-nums">{student.averageScore == null ? "—" : `${student.averageScore}%`}</td><td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => setPasswordStudent(student)} aria-label={`Set new password for ${student.name}`} title="Set new password" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary/10 focus-visible:border-brand-primary"><KeyRound size={16} /></button><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} />
    {manager.dialogs}
    {selectedStudent && <StudentOverviewModal student={selectedStudent} avatar={selectedStudent.avatarUrl} progress={selectedProgress} onClose={() => { setOverviewStudent(null); setSelectedProgress(null); }} />}
    {passwordStudent && <PasswordPreview student={passwordStudent} onClose={() => setPasswordStudent(null)} />}
  </div>;
}

function PasswordPreview({ student, onClose }) {
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get("password") !== fields.get("confirm")) { setError("Passwords do not match."); return; }
    try { await recordsApi.setStudentPassword(student.id, fields.get("password")); toast.success("Password updated."); onClose(); }
    catch (caught) { setError(caught.message); }
  };
  return <Modal onClose={onClose} titleId="student-password-title">
    {(close) => <>
      <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><KeyRound size={21} /></span><div className="min-w-0 flex-1"><h2 id="student-password-title" className="font-display text-xl font-bold">Set new password</h2></div><button type="button" onClick={close} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary"><X size={18} /></button></div>
      <div className="mt-6 rounded-xl border border-border bg-foreground/[.035] px-4 py-3"><p className="font-semibold">{student.name}</p><p className="mt-0.5 break-all text-sm text-muted">{student.email}</p></div>
      <form onSubmit={submit}><div className="mt-5 grid gap-4"><label className="grid gap-2 text-sm font-semibold" htmlFor="student-new-password">New password<input id="student-new-password" name="password" required minLength={8} type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label><label className="grid gap-2 text-sm font-semibold" htmlFor="student-confirm-password">Confirm new password<input id="student-confirm-password" name="confirm" required minLength={8} type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label></div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}<div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><button type="button" onClick={close} className="min-h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary">Cancel</button><button type="submit" className="min-h-10 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white">Set password</button></div></form>
    </>}
  </Modal>;
}
