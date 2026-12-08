import AppButton from "@/components/shared/AppButton";
import { learningPanelEnter } from "./learningStyles";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";

export default function QuizResults({ passed, correctCount, questionCount, score, passingScore, courseHref, lessonHref, onRetry, nextLessonHref, nextLessonLocked }) {
  return (
    <section className={`${learningPanelEnter} w-full max-w-2xl rounded-2xl border border-border bg-surface p-5 text-center shadow-lg sm:p-10`}>
      <span className={`mx-auto grid size-16 place-items-center rounded-full ${passed ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
        {passed ? <CheckCircle2 size={32} /> : <RotateCcw size={30} />}
      </span>
      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand-primary">Quiz complete</p>
      <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{passed ? "Great work 🎉 You passed!" : "Keep practicing 💪"}</h1>
      <p className="mt-2 text-sm text-muted">{correctCount} of {questionCount} correct · {score}% score</p>
      <p className="mt-3 text-sm text-muted">{passed ? "Your progress is saved on this device." : `You need ${passingScore}% to pass. Review the lesson and try again.`}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        <Link href={passed ? courseHref : lessonHref} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-bold transition-[background-color,border-color,color] duration-300 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:hover:bg-brand-primary/15 sm:w-auto">
          <ArrowLeft size={16} />{passed ? "Back to course" : "Review lesson"}
        </Link>
        <AppButton type="button" onClick={onRetry} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-[#f5f5f5] transition-colors duration-300 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:hover:bg-[#ad4f0b] sm:w-auto">
          <RotateCcw size={16} /> Retry quiz
        </AppButton>
        {nextLessonHref && (nextLessonLocked ? (
          <AppButton type="button" disabled title="Pass this quiz to unlock the next lesson" className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-foreground/10 px-5 text-sm font-bold text-muted sm:w-auto">
            Next lesson <ArrowRight size={16} />
          </AppButton>
        ) : (
          <Link href={nextLessonHref} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-[#f5f5f5] transition-[background-color,filter] duration-300 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-700 dark:hover:bg-emerald-800 sm:w-auto">
            Next lesson <ArrowRight size={16} />
          </Link>
        ))}
      </div>
    </section>
  );
}
