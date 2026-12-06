"use client";

import Image from "next/image";
import DashboardOverviewContent from "@/components/student/DashboardOverviewContent";
import RecordOverview from "@/components/admin/records/RecordOverview";
import { learningSummary } from "@/data/learningProgress";

export default function StudentOverviewModal({ student, avatar, progress, onClose }) {
  const overall = progress ? learningSummary(progress).overall : null;
  return <RecordOverview record={student} kind="student" title="Student overview" wide contentClassName="bg-background" onClose={onClose}>
    <div className="space-y-4 lg:space-y-6">
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6" aria-label="Student profile">
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary/10 font-display text-lg font-bold text-brand-primary">{student.id === "local-student" ? <Image src={avatar || "/assets/images/avatar.png"} alt="" width={56} height={56} unoptimized={Boolean(avatar)} className="size-full object-cover" /> : student.name.split(" ").map((part) => part[0]).join("")}</span>
        <div className="min-w-0 flex-1"><h3 className="truncate font-display text-xl font-bold">{student.name}</h3><p className="break-all text-sm leading-tight text-muted">{student.email}</p></div>
        <p className="ml-auto shrink-0 text-right text-sm font-semibold text-brand-primary">Overall path: {overall == null ? "—" : `${overall}% complete`}</p>
      </section>
      {progress ? <DashboardOverviewContent profile={student} progress={progress} showHeading={false} adminPreview /> : <section className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6">Learning activity is not available for this student yet.</section>}
    </div>
  </RecordOverview>;
}
