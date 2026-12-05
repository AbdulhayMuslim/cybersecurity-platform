"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, RotateCcw, XCircle, X } from "lucide-react";
import { lessonComplete, lessonStepsComplete, lessonUnlocked, recordQuizAttempt, useLearningProgress } from "@/data/learningProgress";
import { getCourse } from "@/data/studentLearning";

const actionHover = "transition-[background-color,filter] duration-300 enabled:hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:enabled:hover:brightness-110";

export default function QuizExperience({ quiz, courseId, lessonId }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const progress = useLearningProgress();
  const course = getCourse(courseId);
  const lessonIndex = course?.lessons.findIndex((item) => item.id === lessonId) ?? -1;
  const currentLesson = course?.lessons[lessonIndex];
  const nextLesson = course?.lessons[lessonIndex + 1];
  const canOpenNextLesson = currentLesson && lessonComplete(courseId, currentLesson, progress);
  const question = quiz.questions[index];
  const finished = index >= quiz.questions.length;
  const correctCount = answers.filter(Boolean).length;
  const score = Math.round((correctCount / quiz.questions.length) * 100);
  const lessonHref = `/dashboard/lessons/${courseId}/${lessonId}`;
  const courseHref = `/dashboard/lessons#course-${courseId}`;

  function checkAnswer() {
    if (selected === null) return;
    setSubmitted(true);
  }

  function nextQuestion() {
    if (!question || !submitted || selected === null) return;
    const nextAnswers = [...answers, selected === question.answer];
    if (index === quiz.questions.length - 1) {
      recordQuizAttempt(courseId, lessonId, quiz.id, Math.round(nextAnswers.filter(Boolean).length / quiz.questions.length * 100));
    }
    setAnswers(nextAnswers);
    setIndex(index + 1);
    setSelected(null);
    setSubmitted(false);
  }

  function retry() {
    setIndex(0); setAnswers([]); setSelected(null); setSubmitted(false);
  }

  if (!lessonUnlocked(course, lessonId, progress) || !lessonStepsComplete(courseId, lessonId, progress)) return <div className="grid h-full place-items-center p-5 text-center"><div><h1 className="font-display text-2xl font-bold">Finish the lesson first</h1><p className="mt-2 text-muted">Complete each lesson step to unlock its quiz.</p><Link className="mt-5 inline-flex rounded-xl bg-brand-primary px-5 py-3 font-bold text-[#f5f5f5]" href={lessonHref}>Go to lesson</Link></div></div>;

  const passed = score >= quiz.passingScore;
  const isCorrect = selected === question?.answer;
  return (
    <div className="learning-layout flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <header className="learning-side-header mx-auto flex w-full max-w-4xl shrink-0 items-center gap-3 px-4 py-1.5 sm:gap-5 sm:px-8 sm:py-2">
        <Link href={courseHref} aria-label="Close quiz" className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted hover:text-brand-primary"><X size={20} /><span className="learning-rail-tooltip" aria-hidden="true">Close quiz</span></Link>
        <div className="learning-quiz-progress h-2.5 flex-1 overflow-hidden rounded-full bg-foreground/10"><div className="learning-quiz-progress-fill h-full rounded-full bg-brand-primary transition-all duration-300" style={{ "--quiz-progress": `${finished ? 100 : (index / quiz.questions.length) * 100}%` }} /></div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted sm:text-sm">{finished ? "Done" : `${index + 1} / ${quiz.questions.length}`}</span>
        <ThemeSwitcher lesson />
      </header>
      <main className="learning-side-main mx-auto flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center px-4 pb-2 sm:px-8">
        {finished ? <section key="results" className="learning-panel-enter w-full max-w-2xl rounded-[1.5rem] border border-border bg-surface p-5 text-center shadow-lg sm:p-10"><span className={`mx-auto grid size-16 place-items-center rounded-full ${passed ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>{passed ? <CheckCircle2 size={32} /> : <RotateCcw size={30} />}</span><p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand-primary">Quiz complete</p><h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{passed ? "Great work 🎉 You passed!" : "Keep practicing 💪"}</h1><p className="mt-2 text-sm text-muted">{correctCount} of {quiz.questions.length} correct · {score}% score</p><p className="mt-3 text-sm text-muted">{passed ? "Your progress is saved on this device." : `You need ${quiz.passingScore}% to pass. Review the lesson and try again.`}</p><div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center"><Link href={passed ? courseHref : lessonHref} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border px-5 sm:w-auto text-sm font-bold transition-[background-color,border-color,color] duration-300 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:hover:bg-brand-primary/15"><ArrowLeft size={16} />{passed ? "Back to course" : "Review lesson"}</Link><button type="button" onClick={retry} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 sm:w-auto text-sm font-bold text-[#f5f5f5] transition-colors duration-300 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:hover:bg-[#ad4f0b]"><RotateCcw size={16} /> Retry quiz</button>{nextLesson && (canOpenNextLesson ? <Link href={`/dashboard/lessons/${courseId}/${nextLesson.id}`} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 sm:w-auto text-sm font-bold text-[#f5f5f5] transition-[background-color,filter] duration-300 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-700 dark:hover:bg-emerald-800">Next lesson <ArrowRight size={16} /></Link> : <button type="button" disabled title="Pass this quiz to unlock the next lesson" className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-foreground/10 px-5 sm:w-auto text-sm font-bold text-muted">Next lesson <ArrowRight size={16} /></button>)}</div></section> : <section key={index} className="learning-panel-enter flex h-full min-h-0 max-h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-lg lg:h-auto"><div className="learning-quiz-scroll min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"><p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Knowledge check</p><h1 className="mt-2 font-display text-[clamp(1.125rem,2.3vw,1.65rem)] font-bold leading-tight">{question.prompt}</h1><div className="mt-3 grid gap-2 sm:mt-4">{question.options.map((option, optionIndex) => { const chosen = selected === optionIndex; const correctOption = submitted && optionIndex === question.answer; const wrong = submitted && chosen && !correctOption; return <button key={option} type="button" disabled={submitted} onClick={() => setSelected(optionIndex)} className={`flex min-h-10 w-full items-center gap-3 rounded-xl border px-3 py-1.5 text-left text-sm font-semibold transition-colors sm:min-h-11 sm:px-4 ${correctOption ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : wrong ? "border-red-500 bg-red-500/10 text-red-500" : chosen ? "border-brand-primary bg-brand-primary/10 text-brand-primary" : "border-border bg-background hover:border-brand-primary"}`}><span className="grid size-6 shrink-0 place-items-center rounded-full border border-current text-xs">{String.fromCharCode(65 + optionIndex)}</span><span className="flex-1">{option}</span>{correctOption ? <CheckCircle2 size={18} /> : wrong ? <XCircle size={18} /> : null}</button>; })}</div>{submitted && <p role="status" className={`learning-panel-enter mt-2 rounded-xl px-4 py-2 text-sm leading-snug ${isCorrect ? "bg-emerald-500/10" : "bg-amber-500/10"}`}><strong>{isCorrect ? "Correct. " : "Not quite. "}</strong>{question.explanation}</p>}</div></section>}
      </main>
      {!finished && <footer className="learning-side-footer shrink-0 border-t border-border bg-surface px-4 py-1.5 sm:px-8 sm:py-2"><div className="learning-side-actions mx-auto flex max-w-4xl justify-end">{submitted ? <button type="button" onClick={nextQuestion} className={`min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm ${actionHover}`}><span className="lg:sr-only">{index === quiz.questions.length - 1 ? "See results" : "Continue"}</span><ArrowRight size={19} aria-hidden="true" className="hidden lg:block" /><span className="learning-rail-tooltip" aria-hidden="true">{index === quiz.questions.length - 1 ? "See results" : "Continue"}</span></button> : <button type="button" onClick={checkAnswer} disabled={selected === null} className={`min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm disabled:cursor-not-allowed disabled:opacity-40 ${actionHover}`}><Check size={19} aria-hidden="true" className="hidden lg:block" /><span className="lg:sr-only">Check answer</span><span className="learning-rail-tooltip" aria-hidden="true">Check answer</span></button>}</div></footer>}
    </div>
  );
}
