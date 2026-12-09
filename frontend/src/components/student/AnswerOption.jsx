"use client";

import AppButton from "@/components/shared/AppButton";

export default function AnswerOption({ option, index, selected, onSelect, variant = "quiz" }) {
  const chosen = selected === index;
  const isLesson = variant === "lesson";
  const stateClass = chosen
    ? isLesson ? "border-brand-primary bg-brand-primary/10" : "border-brand-primary bg-brand-primary/10 text-brand-primary"
    : "border-border bg-background hover:border-brand-primary";

  return (
    <AppButton
      type="button"
      aria-pressed={chosen}
      onClick={() => onSelect(index)}
      className={`flex w-full items-center gap-3 rounded-xl border text-left text-sm font-semibold transition-colors focus-visible:shadow-[0_0_0_2px_#0091DE] ${isLesson ? "min-h-12 px-4 py-2 sm:min-h-14 sm:text-base" : "min-h-10 px-3 py-1.5 sm:min-h-11 sm:px-4"} ${stateClass}`}
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-xs">
        {String.fromCharCode(65 + index)}
      </span>
      <span className="flex-1">{option}</span>
    </AppButton>
  );
}
