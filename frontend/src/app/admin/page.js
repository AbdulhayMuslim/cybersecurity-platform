"use client";


import dynamic from "next/dynamic";
import Link from "next/link";
import { BookOpen, ClipboardCheck, FileText, TrendingUp, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { dashboardStatIcon } from "@/components/shared/dashboardStatIcon";
import { useAdminRecords } from "@/components/admin/records/useAdminRecords";
import { profileFirstName, useProfileDetails } from "@/data/profileDetails";
import { useAdminStats } from "@/hooks/useAdminStats";

const RadialProgress = dynamic(() => import("@/components/student/RadialProgress"), { ssr: false });

export default function AdminOverview() {
  const profile = useProfileDetails(true);
  const firstName = profile.name === "AM Security Admin" ? "Admin" : profileFirstName(profile.name, "Admin");
  const courseRecords = useAdminRecords("courses", []);
  const lessonRecords = useAdminRecords("content", []);
  const studentRecords = useAdminRecords("students", []);
  const courses = courseRecords.records;
  const lessons = lessonRecords.records;
  const students = studentRecords.records;
  const adminStats = useAdminStats();
  const stats = [
    { label: "Courses", count: courses.length, icon: BookOpen, color: "#EA4335", href: "/admin/courses" },
    { label: "Lessons", count: lessons.length, icon: FileText, color: "#A64FA3", href: "/admin/content" },
    { label: "Students", count: students.length, icon: Users, color: "#4285F4", href: "/admin/students" },
    { label: "Quiz score", count: adminStats.averageQuizScore == null ? "—%" : `${adminStats.averageQuizScore}%`, icon: ClipboardCheck, color: "#f38022", href: "/admin/content" },
  ];

  if (!courseRecords.loaded || !lessonRecords.loaded || !studentRecords.loaded) return null;
  return <div className="space-y-4 lg:space-y-6">
    <AdminPageHeader title={`Welcome back, ${firstName}`} />
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Admin overview summary">
      {stats.map(({ label, count, icon: Icon, color, href }) => (
        <Link key={label} href={href} className="group flex h-48 min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 shadow-[0_10px_30px_rgb(20_20_20_/.04)] transition-[border-color,translate,box-shadow] duration-300 ease-in-out hover:-translate-y-1 hover:border-brand-primary/50 hover:shadow-[0_18px_40px_rgb(20_20_20_/.1)]">
          <div className="flex items-start justify-between gap-2 text-left sm:gap-4"><p className="text-xs text-muted sm:text-sm">{label}</p><span className={dashboardStatIcon} style={{ "--icon-color": color, color }}><Icon size={21} /></span></div>
          <div className="flex min-h-0 flex-1 items-center justify-center"><div className="flex w-full justify-center sm:w-32"><RadialProgress value={100} displayValue={String(count)} color={color} hollowSize="78%" largerMobile label={`${label}: ${count}`} /></div></div>
        </Link>
      ))}
    </section>
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_10px_30px_rgb(20_20_20_/.04)] sm:p-6" aria-labelledby="course-completion-title">
      <div className="flex items-start justify-between gap-3"><div><h2 id="course-completion-title" className="font-display text-xl font-bold">Course completion</h2><p className="text-sm text-muted">Percentage of all students who completed each course.</p></div><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary"><TrendingUp size={21} /></span></div>
      <div className="mt-6 space-y-5">
        {courses.map((course) => (
          <div key={course._recordId}>
            <div className="flex items-start justify-between gap-4 text-sm"><span className="font-medium">{course.title}</span><strong className="shrink-0 tabular-nums">{adminStats.completion[course.id] ?? 0}%</strong></div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-foreground/10" role="img" aria-label={`${course.title}: ${adminStats.completion[course.id] ?? 0}% complete`}><div className="h-full rounded-full bg-brand-secondary" style={{ width: `${adminStats.completion[course.id] ?? 0}%` }} /></div>
          </div>
        ))}
        {!courses.length && <p className="text-sm text-muted">No courses available.</p>}
      </div>
    </section>
  </div>;
}
