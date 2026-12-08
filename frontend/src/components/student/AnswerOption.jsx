"use client";

import AppButton from "@/components/shared/AppButton";

import { CheckCircle2, XCircle } from "lucide-react";

export default function AnswerOption({ option, index, selected, submitted, correctAnswer, onSelect, variant = "quiz" }) {
  const chosen = selected === index;
  const correct = submitted && index === correctAnswer;
  const wrong = submitted && chosen && !correct;
  const isLesson = variant === "lesson";
  const stateClass = correct
    ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    : wrong
      ? isLesson ? "border-amber-500 bg-amber-500/10" : "border-red-500 bg-red-500/10 text-red-500"
      : chosen
        ? isLesson ? "border-brand-primary bg-brand-primary/10" : "border-brand-primary bg-brand-primary/10 text-brand-primary"
        : "border-border bg-background hover:border-brand-primary";

  return (
    <AppButton
      type="button"
      aria-pressed={chosen}
      disabled={submitted}
      onClick={() => onSelect(index)}
      className={`flex w-full items-center gap-3 rounded-xl border text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${isLesson ? "min-h-12 px-4 py-2 sm:min-h-14 sm:text-base" : "min-h-10 px-3 py-1.5 sm:min-h-11 sm:px-4"} ${stateClass}`}
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-xs">
        {String.fromCharCode(65 + index)}
      </span>
      <span className="flex-1">{option}</span>
      {!isLesson && correct && <CheckCircle2 size={18} aria-hidden="true" />}
      {!isLesson && wrong && <XCircle size={18} aria-hidden="true" />}
    </AppButton>
  );
}
