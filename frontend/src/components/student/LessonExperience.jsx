"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ExternalLink, MousePointerClick, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "./LearningUI";
import { lessonUnlocked, useLearningProgress } from "@/data/learningProgress";

const clues = [
  { title: "Check the full web address", text: "Look for misspellings, extra words, or a different ending. A familiar logo does not prove the address is real." },
  { title: "Notice pressure", text: "Messages that demand immediate action are trying to make you react before checking." },
  { title: "Trust useful warning signs", text: "If your password manager does not recognize the page or your browser warns you, stop and investigate." },
];

export default function LessonExperience({ course, lesson }) {
  const progress = useLearningProgress();
  const [choice, setChoice] = useState(null);
  const safeChoice = choice === "check";

  if (!lessonUnlocked(course, lesson.id, progress)) return <div className="rounded-2xl border border-border bg-surface p-8"><h1 className="font-display text-2xl font-bold">This lesson is locked</h1><p className="mt-2 text-muted">Complete the earlier lessons in this course to unlock it.</p><Link className="mt-4 inline-block text-brand-primary underline" href={`/dashboard/lessons/${course.id}`}>View course lessons</Link></div>;

  return (
    <div className="space-y-4 lg:space-y-6">
      <Breadcrumbs items={[{ label: "Dashboard", href: "/dashboard" }, { label: "My courses", href: "/dashboard/courses" }, { label: course.shortTitle, href: `/dashboard/lessons/${course.id}` }, { label: lesson.title }]} />
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[.16em] text-brand-primary">Lesson</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">{lesson.description}</p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-foreground/10"><div className="h-full w-2/3 rounded-full bg-brand-primary" /></div>
        <p className="mt-2 text-xs font-semibold text-muted">Lesson progress: 2 of 3 activities</p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_.9fr]">
        <article className="rounded-2xl border border-border bg-surface p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><ExternalLink size={21} /></span>
          <h2 className="mt-4 font-display text-2xl font-bold">A copied page can look convincing</h2>
          <p className="mt-3 text-base leading-7 text-muted">Attackers can copy a logo, layout, and colors. The web address is harder to copy exactly, which makes it one of your strongest clues.</p>
          <div className="mt-5 break-all rounded-2xl border border-red-500/25 bg-red-500/5 p-4 font-mono text-sm"><span className="text-muted">https://</span><span className="font-bold text-red-500">accounts-go0gle.example</span><span className="text-muted">/signin</span></div>
          <p className="mt-3 text-sm leading-6 text-muted">The zero in “go0gle” and the unrelated ending are warning signs.</p>
        </article>
        <aside className="rounded-2xl bg-[#102f45] p-6 text-white dark:bg-[#20242b]">
          <p className="text-sm font-bold uppercase tracking-[.15em] text-[#79c8f2]">Remember</p>
          <div className="mt-4 space-y-4">{clues.map((clue) => <div key={clue.title} className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-[#8bcf2f]" size={20} /><div><h3 className="font-display font-bold">{clue.title}</h3><p className="mt-1 text-sm leading-6 text-white/70">{clue.text}</p></div></div>)}</div>
        </aside>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-500"><MousePointerClick size={21} /></span><div><p className="text-sm font-bold uppercase tracking-[.15em] text-violet-500">Practice decision</p><h2 className="mt-1 font-display text-2xl font-bold">Would you use this login link?</h2></div></div>
        <div className="mt-5 rounded-2xl border border-border bg-background p-5"><p className="text-sm font-semibold">School IT Support</p><p className="mt-2 text-sm leading-6 text-muted">Your mailbox will be deleted today. Confirm your password now at school-mailbox-help.example.</p></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><button type="button" onClick={() => setChoice("click")} className={`min-h-12 rounded-xl border px-4 text-sm font-bold transition-colors duration-200 ${choice === "click" ? "border-red-500 bg-red-500/10 text-red-500" : "border-border hover:border-red-500"}`}>Open the link</button><button type="button" onClick={() => setChoice("check")} className={`min-h-12 rounded-xl border px-4 text-sm font-bold transition-colors duration-200 ${choice === "check" ? "border-brand-secondary bg-brand-secondary/10 text-brand-secondary" : "border-border hover:border-brand-secondary"}`}>Check through the official school portal</button></div>
        {choice ? <div className={`mt-5 flex gap-3 rounded-2xl p-4 ${safeChoice ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{safeChoice ? <ShieldCheck className="shrink-0" /> : <AlertTriangle className="shrink-0" />}<div><p className="font-bold">{safeChoice ? "Good decision" : "Pause before clicking"}</p><p className="mt-1 text-sm leading-6">{safeChoice ? "You avoided the message link and used a trusted route to check the claim." : "The urgent deadline and unrelated address are warning signs. Open the official portal yourself instead."}</p></div></div> : null}
      </section>

      <div className="rounded-2xl border border-border bg-surface p-4"><p className="font-display font-bold">Required quizzes</p><p className="mt-1 text-sm text-muted">Pass each quiz to complete this lesson.</p><div className="mt-4 flex flex-wrap gap-3">{lesson.quizzes.map((quiz) => <Link key={quiz.id} href={`/dashboard/lessons/${course.id}/${lesson.id}/quiz/${quiz.id}`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-primary px-5 text-sm font-bold text-white transition-colors duration-200 hover:bg-brand-primary-hover dark:text-brand-contrast">{quiz.title} · {quiz.passingScore}% to pass</Link>)}</div></div>
    </div>
  );
}
