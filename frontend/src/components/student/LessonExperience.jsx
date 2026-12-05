"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Lightbulb, ShieldCheck, X } from "lucide-react";
import { courseImages } from "@/data/courseImages";
import { lessonSteps } from "@/data/lessonSteps";
import { lessonUnlocked, recordLessonStepsComplete, useLearningProgress } from "@/data/learningProgress";

const totalSteps = 3;
const actionHover = "transition-[background-color,filter] duration-300 enabled:hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:enabled:hover:brightness-110";

export default function LessonExperience({ course, lesson }) {
  const router = useRouter();
  const progress = useLearningProgress();
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const content = lessonSteps[lesson.id];
  const courseHref = `/dashboard/lessons#course-${course.id}`;
  const quizHref = `/dashboard/lessons/${course.id}/${lesson.id}/quiz/${lesson.quizzes[0].id}`;
  const correct = choice === content.answer;

  function advance() {
    if (step === totalSteps - 1) {
      recordLessonStepsComplete(course.id, lesson.id);
      router.push(quizHref);
      return;
    }
    setStep((current) => current + 1);
    setChoice(null);
    setChecked(false);
  }

  if (!lessonUnlocked(course, lesson.id, progress)) return (
    <div className="grid h-full place-items-center p-5 text-center">
      <div><h1 className="font-display text-2xl font-bold">This lesson is locked</h1><p className="mt-2 text-muted">Complete the earlier lessons in this course first.</p><Link href={courseHref} className="mt-5 inline-flex rounded-xl bg-brand-primary px-5 py-3 font-bold text-[#f5f5f5]">Back to course</Link></div>
    </div>
  );

  return (
    <div className="learning-layout flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <header className="learning-side-header mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 py-1.5 sm:gap-5 sm:px-8 sm:py-2">
        <Link href={courseHref} aria-label="Close lesson" className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"><X size={20} /><span className="learning-rail-tooltip" aria-hidden="true">Close lesson</span></Link>
        <div className="learning-step-progress flex flex-1 gap-1.5" role="progressbar" aria-label="Lesson steps" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
          {Array.from({ length: totalSteps }, (_, index) => <span key={index} className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${index <= step ? "bg-brand-primary" : "bg-foreground/10"}`} />)}
        </div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted sm:text-sm">{step + 1} / {totalSteps}</span>
        <ThemeSwitcher lesson />
      </header>

      <main className="learning-side-main mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-4 pb-2 sm:px-8">
        <section key={step} className="learning-panel-enter grid max-h-full w-full overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-[0_16px_48px_rgba(0,0,0,.08)] dark:shadow-[0_16px_48px_rgba(0,0,0,.16)] sm:rounded-[2rem]">
          {step === 0 && <div className="grid md:grid-cols-[.95fr_1.05fr]">
            <div className="relative h-[clamp(120px,23svh,270px)] overflow-hidden md:h-[min(60svh,420px)] lg:h-[min(76svh,620px)]"><Image src={courseImages[course.id]} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority /><div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent md:bg-gradient-to-r" /></div>
            <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10"><span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-brand-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-primary"><ShieldCheck size={15} /> Lesson {course.lessons.findIndex((item) => item.id === lesson.id) + 1}</span><p className="text-sm font-semibold text-muted">{course.title}</p><h1 className="mt-2 font-display text-[clamp(1.5rem,4vw,2.7rem)] font-bold leading-tight">{lesson.title}</h1><p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">{lesson.description}</p><p className="mt-5 text-xs font-semibold text-brand-primary sm:text-sm">Learn a skill · Try a decision · Take the quiz</p></div>
          </div>}
          {step === 1 && <div className="grid md:grid-cols-[.9fr_1.1fr]">
            <div className="relative flex min-h-[clamp(120px,22svh,220px)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#087eb3] via-[#155b9d] to-[#263074] p-5 text-white md:min-h-[min(60svh,420px)]"><div aria-hidden="true" className="absolute -right-12 -top-12 size-48 rounded-full border-[28px] border-white/10" /><div aria-hidden="true" className="absolute -bottom-16 -left-12 size-52 rounded-full bg-white/10" /><div className="relative grid size-20 place-items-center rounded-3xl border border-white/35 bg-white/15 shadow-xl backdrop-blur sm:size-28"><Lightbulb size={42} strokeWidth={1.7} /></div></div>
            <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">The key idea</p><h1 className="mt-2 font-display text-[clamp(1.45rem,3.6vw,2.5rem)] font-bold leading-tight">{content.idea}</h1><p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{content.example}</p><div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-primary/20 bg-brand-primary/8 p-3 text-sm leading-relaxed sm:p-4"><Check className="mt-0.5 shrink-0 text-brand-primary" size={18} /><p>{content.cue}</p></div></div>
          </div>}
          {step === 2 && <div className="p-4 sm:p-8 md:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">Your turn</p><h1 className="mt-2 font-display text-[clamp(1.4rem,3.5vw,2.4rem)] font-bold leading-tight">{content.question}</h1><div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3">{content.options.map((option, index) => <button key={option} type="button" disabled={checked} onClick={() => setChoice(index)} className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2 text-left text-sm font-semibold transition-colors sm:min-h-14 sm:text-base ${checked && index === content.answer ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : checked && choice === index ? "border-amber-500 bg-amber-500/10" : choice === index ? "border-brand-primary bg-brand-primary/10" : "border-border bg-background hover:border-brand-primary"}`}><span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-xs">{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>{checked && <p role="status" className={`learning-panel-enter mt-3 rounded-xl px-4 py-2.5 text-sm font-medium ${correct ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-800 dark:text-amber-300"}`}>{correct ? "Nice choice! " : "Try again. "}{content.feedback}</p>}</div>}
        </section>
      </main>

      <footer className="learning-side-footer shrink-0 border-t border-border bg-surface px-4 py-1.5 sm:px-8 sm:py-2"><div className="learning-side-actions mx-auto flex max-w-5xl items-center justify-between gap-3">{step > 0 ? <button type="button" onClick={() => { setStep((current) => current - 1); setChecked(false); setChoice(null); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-muted hover:text-foreground sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm"><ArrowLeft size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className="lg:sr-only">Back</span><span className="learning-rail-tooltip" aria-hidden="true">Back</span></button> : <span className="text-xs font-medium text-muted sm:text-sm lg:hidden">Take it one step at a time</span>}{step === 2 && !checked ? <button type="button" disabled={choice === null} onClick={() => setChecked(true)} className={`min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm disabled:cursor-not-allowed disabled:opacity-40 ${actionHover}`}><Check size={19} aria-hidden="true" className="hidden lg:block" /><span className="lg:sr-only">Check answer</span><span className="learning-rail-tooltip" aria-hidden="true">Check answer</span></button> : <button type="button" disabled={step === 2 && !correct} onClick={advance} className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm disabled:cursor-not-allowed disabled:opacity-40 ${actionHover}`}><span className="lg:sr-only">{step === 2 ? "Start quiz" : "Continue"}</span><ArrowRight size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className="learning-rail-tooltip" aria-hidden="true">{step === 2 ? "Start quiz" : "Continue"}</span></button>}</div></footer>
    </div>
  );
}
