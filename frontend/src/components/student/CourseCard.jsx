import Link from "next/link";
import { BookOpen, CheckCircle2, Clock3 } from "lucide-react";
import { courseColor, iconMap, ProgressBar } from "./LearningUI";

export default function CourseCard({ course }) {
  const Icon = iconMap[course.icon];
  const colors = courseColor[course.color];
  const totalMinutes = course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-border bg-surface p-5 shadow-[0_12px_34px_rgb(20_20_20_/.04)] transition duration-200 hover:-translate-y-1 hover:border-brand-primary/50">
      <div className="flex items-center justify-between gap-4">
        <span className={`grid size-10 place-items-center rounded-xl text-white ${colors.solid}`}><Icon size={20} /></span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${course.progress === 100 ? "bg-brand-secondary/10 text-brand-secondary" : "bg-foreground/5 text-muted"}`}>
          {course.progress === 100 ? "Completed" : course.progress === 0 ? "Not started" : "In progress"}
        </span>
      </div>
      <h2 className="mt-5 min-h-[3.5rem] font-display text-xl font-bold leading-7">{course.title}</h2>
      <div className="mt-5 flex flex-wrap gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><BookOpen size={14} /> {course.lessons.length} lessons</span>
        <span className="inline-flex items-center gap-1.5"><Clock3 size={14} /> {totalMinutes} min</span>
        {course.quizScore ? <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} /> Quiz {course.quizScore}%</span> : null}
      </div>
      <div className="mt-auto pt-5">
        <ProgressBar value={course.progress} color={colors.bar} label="Course progress" />
        <Link href={`/dashboard/lessons/${course.id}`} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border px-4 text-sm font-bold transition-colors duration-200 hover:border-brand-primary hover:bg-brand-primary/5 hover:text-brand-primary">
          {course.progress === 100 ? "Review course" : course.progress > 0 ? "Continue course" : "Start course"}
        </Link>
      </div>
    </article>
  );
}
