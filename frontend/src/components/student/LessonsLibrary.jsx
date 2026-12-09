"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { BookOpen, LockKeyhole } from "lucide-react";
import { courseProgress, lessonComplete, lessonUnlocked, useLearningProgress } from "@/data/learningProgress";
import { lessonImage } from "@/data/courseImages";
import RecordImageFallback from "@/components/shared/RecordImageFallback";
import { iconMap, PageHeading } from "./LearningUI";
import SearchField from "@/components/shared/SearchField";
import CustomSelect from "@/components/shared/CustomSelect";

export default function LessonsLibrary({ courses }) {
  const progress = useLearningProgress();
  const [query, setQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All courses");

  useEffect(() => {
    const scrollToCourse = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id.startsWith("course-")) document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    scrollToCourse();
    window.addEventListener("hashchange", scrollToCourse);
    return () => window.removeEventListener("hashchange", scrollToCourse);
  }, []);
  const search = query.trim().toLowerCase();
  const visibleCourses = courses.filter((course) => selectedCourse === "All courses" || course.id === selectedCourse).map((course) => {
    const lessons = course.lessons.map((lesson, index) => {
      const complete = lessonComplete(course.id, lesson, progress);
      const available = lessonUnlocked(course, lesson.id, progress);
      return { ...lesson, complete, available, number: index + 1 };
    });
    const matchingLessons = search && !course.title.toLowerCase().includes(search)
      ? lessons.filter((lesson) => lesson.title.toLowerCase().includes(search))
      : lessons;
    return matchingLessons.length ? { course, lessons: matchingLessons } : null;
  }).filter(Boolean);

  return (
    <div className="space-y-5 lg:space-y-7">
      <PageHeading title="My courses" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField placeholder="Search lessons" value={query} onChange={setQuery} />
        <CustomSelect subtleFocus ariaLabel="Filter lessons by course" value={selectedCourse} onChange={setSelectedCourse} options={[{ value: "All courses", label: "All courses" }, ...courses.map((course) => ({ value: course.id, label: course.title }))]} className="sm:w-56" />
      </div>

      {visibleCourses.length ? visibleCourses.map(({ course, lessons }, courseIndex) => {
        const percent = courseProgress(course, progress);
        const status = percent === 100 ? "Completed" : percent === 0 ? "Not started" : "In progress";
        const CourseIcon = iconMap[course.icon] ?? BookOpen;
        return (
          <section key={course.id} id={`course-${course.id}`} className="scroll-mt-6 space-y-4" aria-labelledby={`course-title-${course.id}`}>
            <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(125deg,#008ed8,#006ca8_55%,#18496a)] p-6 text-white shadow-[0_22px_60px_rgb(0_109_168_/.22)] sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border-[28px] border-white/10" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full border-[18px] border-white/[.07]" />
              <div className="relative flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15 sm:size-14"><CourseIcon size={27} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-white/80">Course {courseIndex + 1} · {status}</p>
                  <h2 id={`course-title-${course.id}`} className="mt-1 font-display text-xl font-bold sm:text-2xl">{course.title}</h2>
                </div>
                <span className="shrink-0 text-sm font-bold">{percent}%</span>
              </div>
              <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-black/20" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><div className="h-full origin-left animate-[course-progress-fill_850ms_cubic-bezier(.22,1,.36,1)_both] motion-reduce:animate-none rounded-full bg-white" style={{ width: `${percent}%` }} /></div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {lessons.map((lesson) => {
                const current = lesson.available && !lesson.complete;
                const href = `/dashboard/lessons/${course.id}/${lesson.id}`;
                const cardClass = `group block h-full overflow-hidden rounded-2xl border border-border bg-surface text-center shadow-[0_8px_24px_rgba(54,69,77,0.07)] transition-shadow duration-300 hover:shadow-[0_14px_30px_rgba(54,69,77,0.13)] focus-visible:border-brand-primary focus-visible:shadow-[0_0_0_2px_#0091DE] dark:bg-[#343840] ${lesson.available ? "cursor-pointer" : "cursor-default"}`;
                const content = (
                  <>
                    <div className="relative aspect-[1.55] overflow-hidden bg-background">
                      {lessonImage(lesson) ? <Image src={lesson.image} alt="" width={1600} height={960} className="size-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]" /> : <RecordImageFallback size={40} />}
                      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-full translate-y-full bg-[#80027f]/65 transition-transform duration-[600ms] ease-out group-hover:translate-y-0" />
                      {!lesson.available && <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center bg-black/35"><span className="grid size-12 place-items-center rounded-full border border-white/50 bg-black/50 text-white shadow-lg backdrop-blur-sm"><LockKeyhole size={22} strokeWidth={2.2} /></span></span>}
                    </div>
                    <div className="px-2 py-2.5">
                      <span className="block text-[.6rem] font-semibold uppercase tracking-[.08em] text-brand-primary">Lesson {lesson.number} · {lesson.complete ? "Completed" : current ? "Up next" : "Locked"}</span>
                      <h3 className="mt-1 line-clamp-2 font-display text-base font-bold leading-6 text-brand-primary sm:text-lg">{lesson.title}</h3>
                    </div>
                  </>
                );
                return lesson.available
                  ? <Link key={`${course.id}-${lesson.id}`} href={href} className={cardClass} aria-label={`${current ? "Start" : "Review"} ${lesson.title}`}>{content}</Link>
                  : <article key={`${course.id}-${lesson.id}`} aria-label={`${lesson.title}, locked`} className={cardClass}>{content}</article>;
              })}
            </div>
          </section>
        );
      }) : <p className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted">No lessons found.</p>}
    </div>
  );
}
