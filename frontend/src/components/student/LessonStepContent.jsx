import { learningPanelEnter } from "./learningStyles";
import Image from "next/image";
import { Check, Lightbulb, ShieldCheck } from "lucide-react";
import { courseImages } from "@/data/courseImages";
import AnswerOption from "./AnswerOption";

export function LessonIntro({ course, lesson }) {
  return (
    <div className="grid md:grid-cols-[.95fr_1.05fr]">
      <div className="relative h-[clamp(120px,23svh,270px)] overflow-hidden md:h-[min(60svh,420px)] lg:h-[min(76svh,620px)]">
        <Image src={courseImages[course.id]} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent md:bg-gradient-to-r" />
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10">
        <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-brand-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-primary">
          <ShieldCheck size={15} /> Lesson {course.lessons.findIndex((item) => item.id === lesson.id) + 1}
        </span>
        <p className="text-sm font-semibold text-muted">{course.title}</p>
        <h1 className="mt-2 font-display text-[clamp(1.5rem,4vw,2.7rem)] font-bold leading-tight">{lesson.title}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">{lesson.description}</p>
        <p className="mt-5 text-xs font-semibold text-brand-primary sm:text-sm">Learn a skill · Try a decision · Take the quiz</p>
      </div>
    </div>
  );
}

export function LessonIdea({ content }) {
  return (
    <div className="grid md:grid-cols-[.9fr_1.1fr]">
      <div className="relative flex min-h-[clamp(120px,22svh,220px)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#087eb3] via-[#155b9d] to-[#263074] p-5 text-white md:min-h-[min(60svh,420px)]">
        <div aria-hidden="true" className="absolute -right-12 -top-12 size-48 rounded-full border-[28px] border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-16 -left-12 size-52 rounded-full bg-white/10" />
        <div className="relative grid size-20 place-items-center rounded-3xl border border-white/35 bg-white/15 shadow-xl backdrop-blur sm:size-28"><Lightbulb size={42} strokeWidth={1.7} /></div>
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">The key idea</p>
        <h1 className="mt-2 font-display text-[clamp(1.45rem,3.6vw,2.5rem)] font-bold leading-tight">{content.idea}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{content.example}</p>
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-primary/20 bg-brand-primary/8 p-3 text-sm leading-relaxed sm:p-4"><Check className="mt-0.5 shrink-0 text-brand-primary" size={18} /><p>{content.cue}</p></div>
      </div>
    </div>
  );
}

export function LessonDecision({ content, choice, checked, onChoice }) {
  const correct = choice === content.answer;
  return (
    <div className="p-4 sm:p-8 md:p-10">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">Your turn</p>
      <h1 className="mt-2 font-display text-[clamp(1.4rem,3.5vw,2.4rem)] font-bold leading-tight">{content.question}</h1>
      <div role="group" aria-label={content.question} className="mt-4 grid gap-2 sm:mt-6 sm:gap-3">
        {content.options.map((option, index) => <AnswerOption key={option} option={option} index={index} selected={choice} submitted={checked} correctAnswer={content.answer} onSelect={onChoice} variant="lesson" />)}
      </div>
      {checked && <p role="status" className={`${learningPanelEnter} mt-3 rounded-xl px-4 py-2.5 text-sm font-medium ${correct ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-800 dark:text-amber-300"}`}>
        {correct ? "Nice choice! " : "Try again. "}{content.feedback}
      </p>}
    </div>
  );
}
