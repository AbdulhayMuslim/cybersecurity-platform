"use client";

import AppButton from "@/components/shared/AppButton";

import { useRef, useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import { LessonIdea, LessonIntro } from "./LessonStepContent";
import LessonExitDialog from "./LessonExitDialog";
import { learningRailTooltip, learningActionTooltip, learningPanelEnter } from "./learningStyles";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { lessonComplete, lessonUnlocked, recordLessonStepsComplete, useLearningProgress } from "@/data/learningProgress";

const actionHover = "transition-[background-color,filter] duration-300 enabled:hover:bg-brand-primary-hover focus-visible:shadow-[0_0_0_2px_#0091DE] dark:enabled:hover:brightness-110";

export default function LessonExperience({ course, lesson }) {
  const router = useRouter();
  const progress = useLearningProgress();
  const [step, setStep] = useState(0);
  const [exitOpen, setExitOpen] = useState(false);
  const advancing = useRef(false);
  const totalSteps = 1 + (lesson.contentSteps?.length || 0);
  const currentStep = lesson.contentSteps?.[step - 1];
  const content = currentStep ? { idea: currentStep.title, example: currentStep.body, cue: "" } : null;
  const courseHref = `/dashboard/lessons#course-${course.id}`;
  const firstQuiz = lesson.quizzes[0];
  const quizHref = firstQuiz ? `/dashboard/lessons/${course.id}/${lesson.id}/quiz/${firstQuiz.id}` : null;
  const completed = lessonComplete(course.id, lesson, progress);

  function closeLesson() {
    if (completed) router.push(courseHref);
    else setExitOpen(true);
  }

  async function advance() {
    if (advancing.current) return;
    advancing.current = true;
    try {
      await recordLessonStepsComplete(course.id, lesson.id, step);
      if (step === totalSteps - 1) router.push(quizHref || courseHref);
      else setStep((current) => current + 1);
    } catch (error) { window.alert(error.message); }
    finally { advancing.current = false; }
  }

  if (!lessonUnlocked(course, lesson.id, progress)) return (
    <div className="grid h-full place-items-center p-5 text-center">
      <div><h1 className="font-display text-2xl font-bold">This lesson is locked</h1><p className="mt-2 text-muted">Complete the earlier lessons in this course first.</p><Link href={courseHref} className="mt-5 inline-flex rounded-xl bg-brand-primary px-5 py-3 font-bold text-[#f5f5f5]">Back to course</Link></div>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background lg:grid lg:grid-cols-[88px_minmax(0,1fr)_88px] lg:grid-rows-[minmax(0,1fr)]">
      <header className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 py-1.5 sm:gap-5 sm:px-8 sm:py-2 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:h-[85svh] lg:max-w-none lg:self-center lg:flex-col lg:justify-center lg:border-r lg:border-border lg:px-3 lg:py-4">
        <AppButton type="button" onClick={closeLesson} aria-label="Close lesson" className="group/rail relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-brand-primary focus-visible:shadow-[0_0_0_2px_#0091DE] "><X size={20} /><span className={learningRailTooltip} aria-hidden="true">Close lesson</span></AppButton>
        <div className="flex flex-1 gap-1.5 lg:min-h-0 lg:w-2.5 lg:flex-col" role="progressbar" aria-label="Lesson steps" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
          {Array.from({ length: totalSteps }, (_, index) => <span key={index} className={`h-2.5 flex-1 rounded-full transition-colors duration-300 lg:h-auto lg:w-2.5 ${index <= step ? "bg-brand-primary" : "bg-foreground/10"}`} />)}
        </div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted sm:text-sm">{step + 1} / {totalSteps}</span>
        <ThemeSwitcher lesson />
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-4 pb-2 sm:px-8 lg:col-start-2 lg:row-start-1 lg:h-full lg:max-w-[1200px] lg:p-[clamp(12px,2vw,28px)]">
        <section key={step} className={`${learningPanelEnter} grid max-h-full w-full overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-surface [scrollbar-color:var(--brand-primary)_#f3f5f9] [scrollbar-width:thin] dark:[scrollbar-color:var(--brand-primary)_#223044] [&::-webkit-scrollbar]:w-[9px] [&::-webkit-scrollbar-track]:my-[.35rem] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#f3f5f9] dark:[&::-webkit-scrollbar-track]:bg-[#223044] [&::-webkit-scrollbar-thumb]:min-h-12 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-[#f3f5f9] [&::-webkit-scrollbar-thumb]:bg-brand-primary dark:[&::-webkit-scrollbar-thumb]:border-[#223044] hover:[&::-webkit-scrollbar-thumb]:bg-brand-primary-hover shadow-[0_16px_48px_rgba(0,0,0,.08)] dark:shadow-[0_16px_48px_rgba(0,0,0,.16)]`}>
          {step === 0 && <LessonIntro course={course} lesson={lesson} />}
          {step > 0 && <LessonIdea content={content} />}
        </section>
      </main>

      <footer className="shrink-0 border-t border-border bg-surface px-4 py-1.5 sm:px-8 sm:py-2 lg:col-start-3 lg:row-start-1 lg:flex lg:h-[85svh] lg:w-full lg:self-center lg:items-center lg:border-l lg:border-t-0 lg:bg-transparent lg:p-2"><div className="mx-auto flex max-w-5xl items-center justify-between gap-3 lg:w-full lg:max-w-none lg:flex-col lg:items-stretch lg:justify-center">{step > 0 ? <AppButton type="button" onClick={() => setStep((current) => current - 1)} className="group/rail relative inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-muted hover:text-foreground sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm lg:mx-auto lg:size-12 lg:min-h-12 lg:justify-center lg:rounded-full lg:p-0"><ArrowLeft size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className="lg:sr-only">Back</span><span className={learningActionTooltip} aria-hidden="true">Back</span></AppButton> : <span className="text-xs font-medium text-muted sm:text-sm lg:hidden">Take it one step at a time</span>}<AppButton type="button" onClick={advance} className={`group/rail relative inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm lg:mx-auto lg:flex lg:size-12 lg:min-h-12 lg:items-center lg:justify-center lg:rounded-full lg:p-0 ${actionHover}`}><span className="lg:sr-only">{step === totalSteps - 1 ? firstQuiz ? "Start quiz" : "Finish lesson" : "Continue"}</span><ArrowRight size={19} aria-hidden="true" className="size-4 sm:size-[19px]" /><span className={learningActionTooltip} aria-hidden="true">{step === totalSteps - 1 ? firstQuiz ? "Start quiz" : "Finish lesson" : "Continue"}</span></AppButton></div></footer>
      {exitOpen && <LessonExitDialog onClose={() => setExitOpen(false)} onConfirm={() => router.push(courseHref)} />}
    </div>
  );
}
