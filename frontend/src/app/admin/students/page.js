"use client";

import { useState } from "react";
import Image from "next/image";
import { KeyRound, UserPlus, X } from "lucide-react";
import { AdminPageHeader, AdminSearch, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import { adminStudents } from "@/data/adminDashboard";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import CustomSelect from "@/components/shared/CustomSelect";
import Modal from "@/components/admin/records/Modal";
import StudentOverviewModal from "@/components/admin/StudentOverviewModal";
import { learningSummary, useLearningProgress } from "@/data/learningProgress";
import { useProfileDetails } from "@/data/profileDetails";
import { useProfileAvatar } from "@/data/profileAvatar";

export default function StudentsPage() {
  const manager = useAdminRecords("students", adminStudents, [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Suspended"] }]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [passwordStudent, setPasswordStudent] = useState(null);
  const [overviewStudent, setOverviewStudent] = useState(null);
  const profile = useProfileDetails();
  const avatar = useProfileAvatar();
  const progress = useLearningProgress();
  const summary = learningSummary(progress);
  const students = manager.records.map((student) => student.id === "local-student" ? { ...student, name: profile.name, email: profile.email } : student);
  const studentSummary = (student) => student.id === "local-student" ? summary : null;
  const visibleStudents = students.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || student.status === status)
  );
  const selectedStudent = students.find((student) => student._recordId === overviewStudent);
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title="Students" />
    <AdminToolbar action={<PrimaryButton icon={UserPlus} onClick={manager.create}>Add student</PrimaryButton>}>
      <AdminSearch placeholder="Search students" value={query} onChange={setQuery} />
      <CustomSelect subtleFocus ariaLabel="Filter students by status" value={status} onChange={setStatus} options={["All statuses", "Active", "Suspended"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={["Student", "Completed lessons", "Average score", "Status", "Actions"]} columnWidths={["27%", "18%", "18%", "15%", "22%"]} centerLastColumn rows={visibleStudents} renderRow={(student) => {
      return <tr key={student._recordId} tabIndex={0} aria-label={`View overview for ${student.name}`} onClick={(event) => { if (!event.target.closest("button")) setOverviewStudent(student._recordId); }} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOverviewStudent(student._recordId); } }} className="cursor-pointer hover:bg-foreground/[.06] focus-visible:bg-brand-primary/10 dark:hover:bg-background/50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary/10 font-bold text-brand-primary">{student.id === "local-student" ? <Image src={avatar || "/assets/images/avatar.png"} alt="" width={40} height={40} unoptimized={Boolean(avatar)} className="size-full object-cover" /> : student.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="truncate font-semibold">{student.name}</p><p className="mt-0.5 truncate text-xs text-muted">{student.email}</p></div></div></td><td className="px-5 py-4 font-semibold tabular-nums">{studentSummary(student)?.completedLessons ?? student.completedLessons ?? "—"}</td><td className="px-5 py-4 font-semibold tabular-nums">{(studentSummary(student)?.quiz.average ?? student.averageScore) == null ? "—" : `${studentSummary(student)?.quiz.average ?? student.averageScore}%`}</td><td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => setPasswordStudent(student)} aria-label={`Set new password for ${student.name}`} title="Set new password" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary/10 focus-visible:border-brand-primary"><KeyRound size={16} /></button><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} />
    {manager.dialogs}
    {selectedStudent && <StudentOverviewModal student={selectedStudent} avatar={selectedStudent.id === "local-student" ? avatar : null} progress={selectedStudent.id === "local-student" ? progress : null} onClose={() => setOverviewStudent(null)} />}
    {passwordStudent && <PasswordPreview student={passwordStudent} onClose={() => setPasswordStudent(null)} />}
  </div>;
}

function PasswordPreview({ student, onClose }) {
  return <Modal onClose={onClose} titleId="student-password-title">
    {(close) => <>
      <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><KeyRound size={21} /></span><div className="min-w-0 flex-1"><h2 id="student-password-title" className="font-display text-xl font-bold">Set new password</h2></div><button type="button" onClick={close} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary"><X size={18} /></button></div>
      <div className="mt-6 rounded-xl border border-border bg-foreground/[.035] px-4 py-3"><p className="font-semibold">{student.name}</p><p className="mt-0.5 break-all text-sm text-muted">{student.email}</p></div>
      <div className="mt-5 grid gap-4"><label className="grid gap-2 text-sm font-semibold" htmlFor="student-new-password">New password<input id="student-new-password" type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label><label className="grid gap-2 text-sm font-semibold" htmlFor="student-confirm-password">Confirm new password<input id="student-confirm-password" type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label></div>
      <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><button type="button" onClick={close} className="min-h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary">Cancel</button><button type="button" disabled className="min-h-10 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white opacity-50">Set password</button></div>
    </>}
  </Modal>;
}
