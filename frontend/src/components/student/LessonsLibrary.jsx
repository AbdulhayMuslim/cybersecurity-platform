"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import CourseCard from "./CourseCard";
import { PageHeading } from "./LearningUI";
import { courseProgress, courseUnlocked, useLearningProgress } from "@/data/learningProgress";

const filters = ["All", "In progress", "Completed", "Not started"];

export default function LessonsLibrary({ courses }) {
  const progress = useLearningProgress();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const visibleCourses = courses.filter((course) => {
    const matchesQuery = `${course.title} ${course.description}`.toLowerCase().includes(query.trim().toLowerCase());
    const value = courseProgress(course, progress);
    const status = !courseUnlocked(course.id, progress) ? "Not started" : value === 100 ? "Completed" : value === 0 ? "Not started" : "In progress";
    return matchesQuery && (filter === "All" || filter === status);
  });

  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeading title="My courses" />
      <section className="rounded-2xl border border-border bg-surface p-4" aria-label="Course filters">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors duration-200 ${filter === item ? "bg-brand-primary text-white dark:text-brand-contrast" : "bg-foreground/5 text-muted hover:text-foreground"}`}>{item}</button>)}
          </div>
          <label className="relative block w-full lg:max-w-xs">
            <span className="sr-only">Search courses</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses" className="min-h-11 w-full rounded-xl border border-border bg-gray-100 pl-10 pr-4 text-sm outline-none focus:border-brand-primary dark:bg-background" />
          </label>
        </div>
      </section>
      {visibleCourses.length ? <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Courses">{visibleCourses.map((course) => <CourseCard key={course.id} course={course} />)}</section> : <section className="rounded-3xl border border-dashed border-border p-10 text-center"><h2 className="font-display text-xl font-bold">No courses found</h2><p className="mt-2 text-sm text-muted">Try a different search or filter.</p></section>}
    </div>
  );
}
