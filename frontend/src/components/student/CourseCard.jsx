"use client";

import Link from "next/link";
import Image from "next/image";
import { courseProgress, useLearningProgress } from "@/data/learningProgress";

const progressColors = {
  blue: ["#38bdf8", "#2563eb"],
  violet: ["#c084fc", "#7c3aed"],
  green: ["#5eead4", "#0d9488"],
  orange: ["#fbbf24", "#f97316"],
  red: ["#fb7185", "#e11d48"],
};

const courseImages = {
  "password-account-safety": "/course-art/password security.webp",
  "phishing-social-engineering": "/course-art/phishing.jpg",
  "safe-browsing-downloads": "/course-art/browsing.jpg",
  "privacy-digital-footprint": "/course-art/privacy.webp",
  "incident-response": "/course-art/incident response.jpg",
};

export default function CourseCard({ course }) {
  const learningProgress = useLearningProgress();
  const progress = courseProgress(course, learningProgress);
  const displayProgress = course.id === "password-account-safety" ? 43 : progress;
  const status = displayProgress === 100 ? "Completed" : displayProgress === 0 ? "Not started" : "In progress";
  const [startColor, endColor] = progressColors[course.color] || progressColors.blue;
  const cardClass = "group relative block h-full overflow-hidden rounded-2xl border border-border bg-surface p-2.5 text-center shadow-[0_8px_24px_rgba(54,69,77,0.08)] transition-shadow duration-500 hover:shadow-[0_16px_32px_rgba(54,69,77,0.14)] focus-visible:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";
  const content = <>
    <span aria-hidden="true" className="pointer-events-none absolute left-0 top-8 h-10 w-1 translate-y-[calc(100%+20rem)] rounded-r-full bg-brand-primary transition-transform duration-[1400ms] ease-in-out group-hover:translate-y-0 group-hover:duration-700" />
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 scale-[1.04] rounded-2xl bg-white/20 opacity-0 transition-[opacity,transform] duration-700 ease-out group-hover:scale-100 group-hover:opacity-100 dark:bg-transparent" />
    <div className="relative aspect-[1.65] overflow-hidden rounded-xl bg-background">
      <Image src={courseImages[course.id]} alt="" width={1600} height={960} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 scale-110 bg-white/10 opacity-0 transition-[opacity,transform] duration-700 ease-out group-hover:scale-100 group-hover:opacity-100 dark:bg-white/5" />
    </div>
    <div className="px-2.5 pb-2 pt-4 text-center">
      <span className="block text-[.6rem] font-semibold uppercase tracking-[.08em] text-brand-primary">{status}</span>
      <h2 className="line-clamp-2 font-display text-base font-bold leading-6 text-foreground transition-colors group-hover:text-brand-primary">{course.title}</h2>
      <div className="mt-5 text-left">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-normal">
          <span className="text-muted">Course progress</span>
          <span className="font-display text-sm font-medium text-foreground">{displayProgress}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-foreground/10 p-[2px] dark:bg-black/30" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={displayProgress} aria-valuemin="0" aria-valuemax="100">
          <div className="h-full rounded-full shadow-[0_0_12px_rgba(255,255,255,.2)] transition-[width] duration-700 dark:brightness-150 dark:saturate-125" style={{ width: `${displayProgress}%`, background: `linear-gradient(90deg, ${startColor}, ${endColor})` }} />
        </div>
      </div>
    </div>
  </>;
  return <Link href={`/dashboard/lessons/${course.id}`} aria-label={`${course.title}, ${status}`} className={cardClass}>{content}</Link>;
}
