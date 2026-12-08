"use client";

import AppButton from "@/components/shared/AppButton";

import { recordsApi } from "@/services/api";
import { toast } from "sonner";

import { useEffect, useState } from "react";
import Image from "next/image";
import { KeyRound, UserPlus, X } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminToolbar, PrimaryButton } from "@/components/admin/AdminUI";
import RecordActions from "@/components/admin/records/RecordActions";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import RecordStatusBadge from "@/components/admin/records/RecordStatusBadge";
import SearchField from "@/components/shared/SearchField";
import CustomSelect from "@/components/shared/CustomSelect";
import Modal from "@/components/shared/Modal";
import StudentOverviewModal from "@/components/admin/StudentOverviewModal";
import DashboardPagination from "@/components/shared/DashboardPagination";
import useResponsivePagination from "@/hooks/useResponsivePagination";

export default function PeoplePage({ kind }) {
  const isAdmin = kind === "admins";
  const label = isAdmin ? "admin" : "student";
  const manager = useAdminRecords(kind, [{ name: "name", label: "Name" }, { name: "email", label: "Email", type: "email" }, { name: "status", label: "Status", options: ["Active", "Suspended"] }]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [passwordStudent, setPasswordStudent] = useState(null);
  const [overviewStudent, setOverviewStudent] = useState(null);
  const [selectedProgress, setSelectedProgress] = useState(null);
  useEffect(() => {
    if (!overviewStudent || isAdmin) return;
    let active = true;
    const refresh = () => recordsApi.studentProgress(overviewStudent).then(({ progress }) => { if (active) setSelectedProgress(progress); }).catch(() => { if (active) setSelectedProgress(null); });
    refresh();
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 4000);
    window.addEventListener("focus", refresh);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [overviewStudent, isAdmin]);
  const students = manager.records;
  const visibleStudents = students.filter((student) =>
    `${student.name} ${student.email}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || student.status === status)
  );
  const { page, totalPages, pageItems, setCurrentPage, resetPage } = useResponsivePagination(visibleStudents);
  const selectedStudent = students.find((student) => student._recordId === overviewStudent);
  if (!manager.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title={isAdmin ? "Admins" : "Students"} />
    <AdminToolbar action={<PrimaryButton icon={UserPlus} onClick={manager.create}>Add {label}</PrimaryButton>}>
      <SearchField placeholder={`Search ${kind}`} value={query} onChange={(value) => { setQuery(value); resetPage(); }} />
      <CustomSelect subtleFocus ariaLabel={`Filter ${kind} by status`} value={status} onChange={(value) => { setStatus(value); resetPage(); }} options={["All statuses", "Active", "Suspended"]} className="sm:w-44" />
    </AdminToolbar>
    <AdminTable columns={isAdmin ? ["Admin", "Last active", "Status", "Actions"] : ["Student", "Completed lessons", "Average score", "Status", "Actions"]} columnWidths={isAdmin ? ["40%", "20%", "18%", "22%"] : ["27%", "18%", "18%", "15%", "22%"]} centerLastColumn rows={pageItems} renderRow={(student) => {
      return <tr key={student._recordId} tabIndex={isAdmin ? undefined : 0} aria-label={isAdmin ? undefined : `View overview for ${student.name}`} onClick={(event) => { if (!isAdmin && !event.target.closest("button")) setOverviewStudent(student._recordId); }} onKeyDown={(event) => { if (!isAdmin && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOverviewStudent(student._recordId); } }} className={isAdmin ? "hover:bg-foreground/[.06] dark:hover:bg-background/50" : "cursor-pointer hover:bg-foreground/[.06] focus-visible:bg-brand-primary/10 dark:hover:bg-background/50"}><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary/10 font-bold text-brand-primary">{student.avatarUrl ? <Image src={student.avatarUrl} alt="" width={40} height={40} unoptimized className="size-full object-cover" /> : student.name.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="truncate font-semibold">{student.name}</p><p className="mt-0.5 truncate text-xs text-muted">{student.email}</p></div></div></td>{isAdmin ? <td className="px-5 py-4 text-sm text-muted">{student.lastActive === "—" ? "—" : new Date(student.lastActive).toLocaleDateString()}</td> : <><td className="px-5 py-4 font-semibold tabular-nums">{student.completedLessons ?? "—"}</td><td className="px-5 py-4 font-semibold tabular-nums">{student.averageScore == null ? "—" : `${student.averageScore}%`}</td></>}<td className="px-5 py-4"><RecordStatusBadge status={student.status} label={student.name} onToggle={() => manager.toggleStatus(student)} /></td><td className="px-5 py-4"><div className="flex justify-end gap-1"><AppButton type="button" onClick={() => setPasswordStudent(student)} aria-label={`Reset password for ${student.name}`} title="Reset password" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary/10 focus-visible:border-brand-primary"><KeyRound size={16} /></AppButton><RecordActions record={student} label={student.name} onEdit={manager.edit} onDelete={manager.remove} /></div></td></tr>;
    }} />
    <DashboardPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} label={isAdmin ? "Admin pages" : "Student pages"} />
    {manager.dialogs}
    {!isAdmin && selectedStudent && <StudentOverviewModal student={selectedStudent} avatar={selectedStudent.avatarUrl} progress={selectedProgress} onClose={() => { setOverviewStudent(null); setSelectedProgress(null); }} />}
    {passwordStudent && <PasswordPreview student={passwordStudent} kind={kind} onClose={() => setPasswordStudent(null)} />}
  </div>;
}

function PasswordPreview({ student, kind, onClose }) {
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get("password") !== fields.get("confirm")) { setError("Passwords do not match."); return; }
    try { await (kind === "admins" ? recordsApi.setAdminPassword(student.id, fields.get("password"), fields.get("currentPassword")) : recordsApi.setStudentPassword(student.id, fields.get("password"), fields.get("currentPassword"))); toast.success("Password reset. Existing sessions were signed out."); onClose(); }
    catch (caught) { setError(caught.message); }
  };
  return <Modal onClose={onClose} titleId="student-password-title" panelClassName="!overflow-hidden !p-0">
    {(close) => <div className="mx-2 my-2 max-h-[calc(100svh-2rem)] overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-color:var(--brand-primary)_#f3f5f9] [scrollbar-gutter:stable] [scrollbar-width:thin] dark:[scrollbar-color:var(--brand-primary)_#223044] [&::-webkit-scrollbar]:w-[9px] [&::-webkit-scrollbar-track]:my-[.35rem] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#f3f5f9] dark:[&::-webkit-scrollbar-track]:bg-[#223044] [&::-webkit-scrollbar-thumb]:min-h-12 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-[#f3f5f9] [&::-webkit-scrollbar-thumb]:bg-brand-primary dark:[&::-webkit-scrollbar-thumb]:border-[#223044] hover:[&::-webkit-scrollbar-thumb]:bg-brand-primary-hover sm:max-h-[calc(100svh-3rem)] sm:px-4 sm:py-4">
      <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><KeyRound size={21} /></span><div className="min-w-0 flex-1"><h2 id="student-password-title" className="font-display text-xl font-bold">Reset account password</h2></div><AppButton type="button" onClick={close} aria-label="Close dialog" className="grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary"><X size={18} /></AppButton></div>
      <div className="mt-6 rounded-xl border border-border bg-foreground/[.035] px-4 py-3"><p className="font-semibold">{student.name}</p><p className="mt-0.5 break-all text-sm text-muted">{student.email}</p></div>
      <form onSubmit={submit}><p className="mt-4 text-sm text-muted">This replaces the account password and signs out its existing sessions. Confirm with your own current password.</p><div className="mt-5 grid gap-4"><label className="grid gap-2 text-sm font-semibold" htmlFor="admin-current-password">Your current password<input id="admin-current-password" name="currentPassword" required type="password" autoComplete="current-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label><label className="grid gap-2 text-sm font-semibold" htmlFor="student-new-password">New password<input id="student-new-password" name="password" required minLength={8} maxLength={128} type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label><label className="grid gap-2 text-sm font-semibold" htmlFor="student-confirm-password">Confirm new password<input id="student-confirm-password" name="confirm" required minLength={8} maxLength={128} type="password" autoComplete="new-password" className="min-h-11 rounded-xl border border-border bg-gray-100 px-4 text-sm font-normal focus:border-brand-primary focus:outline-none dark:bg-background" /></label></div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}<div className="mt-6 flex justify-end gap-2 border-t border-border pt-4"><AppButton type="button" onClick={close} className="min-h-10 rounded-xl border border-border px-4 text-sm font-semibold hover:border-brand-primary hover:text-brand-primary focus-visible:border-brand-primary">Cancel</AppButton><AppButton type="submit" className="min-h-10 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white">Reset password</AppButton></div></form>
    </div>}
  </Modal>;
}
