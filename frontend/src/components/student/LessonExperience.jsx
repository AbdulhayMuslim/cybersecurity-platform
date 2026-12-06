"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import { LessonDecision, LessonIdea, LessonIntro } from "./LessonStepContent";
import LessonExitDialog from "./LessonExitDialog";
import { learningRailTooltip, learningActionTooltip, learningPanelEnter } from "./learningStyles";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { lessonSteps } from "@/data/lessonSteps";
import { lessonComplete, lessonUnlocked, recordLessonStepsComplete, useLearningProgress } from "@/data/learningProgress";

const totalSteps = 3;
const actionHover = "transition-[background-color,filter] duration-300 enabled:hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:enabled:hover:brightness-110";

export default function LessonExperience({ course, lesson }) {
  const router = useRouter();
  const progress = useLearningProgress();
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const content = lessonSteps[lesson.id];
  const courseHref = `/dashboard/lessons#course-${course.id}`;
  const quizHref = `/dashboard/lessons/${course.id}/${lesson.id}/quiz/${lesson.quizzes[0].id}`;
  const correct = choice === content.answer;
  const completed = lessonComplete(course.id, lesson, progress);

  function closeLesson() {
    if (completed) router.push(courseHref);
    else setExitOpen(true);
  }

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
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background lg:grid lg:grid-cols-[88px_minmax(0,1fr)_88px] lg:grid-rows-[minmax(0,1fr)]">
      <header className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 py-1.5 sm:gap-5 sm:px-8 sm:py-2 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:h-[85svh] lg:max-w-none lg:self-center lg:flex-col lg:justify-center lg:border-r lg:border-border lg:px-3 lg:py-4">
        <button type="button" onClick={closeLesson} aria-label="Close lesson" className="group/rail relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"><X size={20} /><span className={learningRailTooltip} aria-hidden="true">Close lesson</span></button>
        <div className="flex flex-1 gap-1.5 lg:min-h-0 lg:w-2.5 lg:flex-col" role="progressbar" aria-label="Lesson steps" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
          {Array.from({ length: totalSteps }, (_, index) => <span key={index} className={`h-2.5 flex-1 rounded-full transition-colors duration-300 lg:h-auto lg:w-2.5 ${index <= step ? "bg-brand-primary" : "bg-foreground/10"}`} />)}
        </div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted sm:text-sm">{step + 1} / {totalSteps}</span>
        <ThemeSwitcher lesson />
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-4 pb-2 sm:px-8 lg:col-start-2 lg:row-start-1 lg:h-full lg:max-w-[1200px] lg:p-[clamp(12px,2vw,28px)]">
        <section key={step} className={`${learningPanelEnter} grid max-h-full w-full overflow-y-auto overflow-x-hidden rounded-[1.5rem] border border-border bg-surface shadow-[0_16px_48px_rgba(0,0,0,.08)] dark:shadow-[0_16px_48px_rgba(0,0,0,.16)] sm:rounded-[2rem]`}>
          {step === 0 && <LessonIntro course={course} lesson={lesson} />}
          {step === 1 && <LessonIdea content={content} />}
          {step === 2 && <LessonDecision content={content} choice={choice} checked={checked} onChoice={setChoice} />}
        </section>
      </main>

      <footer className="shrink-0 border-t border-border bg-surface px-4 py-1.5 sm:px-8 sm:py-2 lg:col-start-3 lg:row-start-1 lg:flex lg:h-[85svh] lg:w-full lg:self-center lg:items-center lg:border-l lg:border-t-0 lg:bg-transparent lg:p-2"><div className="mx-auto flex max-w-5xl items-center justify-between gap-3 lg:w-full lg:max-w-none lg:flex-col lg:items-stretch lg:justify-center">{step > 0 ? <button type="button" onClick={() => { setStep((current) => current - 1); setChecked(false); setChoice(null); }} className="group/rail relative inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-muted hover:text-foreground sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm lg:mx-auto lg:size-12 lg:min-h-12 lg:justify-center lg:rounded-full lg:p-0"><ArrowLeft size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className="lg:sr-only">Back</span><span className={learningActionTooltip} aria-hidden="true">Back</span></button> : <span className="text-xs font-medium text-muted sm:text-sm lg:hidden">Take it one step at a time</span>}{step === 2 && checked && !correct ? <button type="button" onClick={() => { setChoice(null); setChecked(false); }} className={`group/rail relative min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm lg:mx-auto lg:flex lg:size-12 lg:min-h-12 lg:items-center lg:justify-center lg:rounded-full lg:p-0 ${actionHover}`}><RotateCcw size={19} aria-hidden="true" className="hidden lg:block" /><span className="lg:sr-only">Try again</span><span className={learningActionTooltip} aria-hidden="true">Try again</span></button> : step === 2 && !checked ? <button type="button" disabled={choice === null} onClick={() => setChecked(true)} className={`group/rail relative min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm disabled:cursor-not-allowed disabled:opacity-40 lg:mx-auto lg:flex lg:size-12 lg:min-h-12 lg:items-center lg:justify-center lg:rounded-full lg:p-0 ${actionHover}`}><Check size={19} aria-hidden="true" className="hidden lg:block" /><span className="lg:sr-only">Check answer</span><span className={learningActionTooltip} aria-hidden="true">Check answer</span></button> : <button type="button" onClick={advance} className={`group/rail relative inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm lg:mx-auto lg:flex lg:size-12 lg:min-h-12 lg:items-center lg:justify-center lg:rounded-full lg:p-0 ${actionHover}`}><span className="lg:sr-only">{step === 2 ? "Start quiz" : "Continue"}</span><ArrowRight size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className={learningActionTooltip} aria-hidden="true">{step === 2 ? "Start quiz" : "Continue"}</span></button>}</div></footer>
      {exitOpen && <LessonExitDialog onClose={() => setExitOpen(false)} onConfirm={() => router.push(courseHref)} />}
    </div>
  );
}
