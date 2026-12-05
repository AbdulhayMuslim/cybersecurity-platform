"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Breadcrumbs } from "./LearningUI";
import { lessonUnlocked, recordQuizPass, useLearningProgress } from "@/data/learningProgress";
import { getCourse } from "@/data/studentLearning";

export default function QuizExperience({ quiz, courseId, lessonId }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const progress = useLearningProgress();
  const question = quiz.questions[index];
  const finished = index === quiz.questions.length;
  const correctCount = answers.filter(Boolean).length;
  const score = Math.round((correctCount / quiz.questions.length) * 100);
  const breadcrumbs = [{ label: "Dashboard", href: "/dashboard" }, { label: "My courses", href: "/dashboard/courses" }, { label: quiz.courseTitle }, { label: "Quiz" }];

  function checkAnswer() {
    if (selected === null) return;
    setSubmitted(true);
  }

  function nextQuestion() {
    const nextAnswers = [...answers, selected === question.answer];
    if (index === quiz.questions.length - 1) {
      recordQuizPass(courseId, lessonId, quiz.id, Math.round(nextAnswers.filter(Boolean).length / quiz.questions.length * 100));
    }
    setAnswers(nextAnswers);
    setIndex((current) => current + 1);
    setSelected(null);
    setSubmitted(false);
  }

  function retry() {
    setIndex(0); setAnswers([]); setSelected(null); setSubmitted(false);
  }

  if (!lessonUnlocked(getCourse(courseId), lessonId, progress)) return <div className="rounded-2xl border border-border bg-surface p-8"><h1 className="font-display text-2xl font-bold">This lesson is locked</h1><p className="mt-2 text-muted">Complete the earlier lessons in this course before taking its quiz.</p><Link className="mt-4 inline-block text-brand-primary underline" href={`/dashboard/lessons/${courseId}`}>View course lessons</Link></div>;

  if (finished) {
    const passed = score >= quiz.passingScore;
    return <div className="space-y-5"><Breadcrumbs items={breadcrumbs} /><section className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-6 text-center sm:p-10"><span className={`mx-auto grid size-20 place-items-center rounded-full ${passed ? "bg-brand-secondary/10 text-brand-secondary" : "bg-amber-500/10 text-amber-500"}`}>{passed ? <CheckCircle2 size={38} /> : <RotateCcw size={36} />}</span><p className="mt-6 text-sm font-bold uppercase tracking-[.16em] text-brand-primary">Quiz complete</p><h1 className="mt-2 font-display text-3xl font-bold">{passed ? "Great work—you passed!" : "Good practice—review and retry"}</h1><p className="mt-3 text-base leading-7 text-muted">You scored {score}% and answered {correctCount} of {quiz.questions.length} questions correctly.</p><div className="mx-auto mt-6 max-w-sm"><div className="h-3 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full rounded-full ${passed ? "bg-brand-secondary" : "bg-amber-500"}`} style={{ width: `${score}%` }} /></div><div className="mt-2 flex justify-between text-sm"><span className="text-muted">Passing score: {quiz.passingScore}%</span><span className="font-bold">{score}%</span></div></div>{passed ? <div className="mt-6 rounded-2xl bg-brand-primary/10 p-4 text-brand-primary"><p className="font-bold">Quiz passed</p><p className="mt-1 text-sm">Your progress is saved on this device.</p></div> : <div className="mt-6 rounded-2xl bg-amber-500/10 p-4 text-left text-amber-700 dark:text-amber-300"><p className="font-bold">Recommended review</p><p className="mt-1 text-sm leading-6">Review the lesson, then try again. Mistakes are part of learning.</p></div>}<div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Link href={`/dashboard/lessons/${courseId}/${lessonId}`} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-bold transition-colors duration-200 hover:border-brand-primary hover:text-brand-primary">Review lesson</Link><button type="button" onClick={retry} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white duration-200 transition-colors hover:bg-brand-primary-hover dark:text-brand-contrast"><RotateCcw size={16} /> Retry quiz</button></div></section></div>;
  }

  const isCorrect = selected === question.answer;
  return (
    <div className="mx-auto max-w-3xl space-y-4 lg:space-y-6">
      <Breadcrumbs items={breadcrumbs} />
      <div className="mb-5 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold text-brand-primary">{quiz.courseTitle}</p><p className="mt-1 text-muted">{quiz.title}</p></div><span className="shrink-0 font-semibold text-muted">Question {index + 1} of {quiz.questions.length}</span></div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-brand-primary transition-all" style={{ width: `${((index + 1) / quiz.questions.length) * 100}%` }} /></div>
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-8">
        <h1 className="font-display text-xl font-bold leading-8 sm:text-2xl">{question.prompt}</h1>
        <div className="mt-6 space-y-3">{question.options.map((option, optionIndex) => { const chosen = selected === optionIndex; const correct = submitted && optionIndex === question.answer; const wrong = submitted && chosen && !correct; return <button key={option} type="button" disabled={submitted} onClick={() => setSelected(optionIndex)} className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition-colors duration-200 ${correct ? "border-brand-secondary bg-brand-secondary/10 text-brand-secondary" : wrong ? "border-red-500 bg-red-500/10 text-red-500" : chosen ? "border-brand-primary bg-brand-primary/10 text-brand-primary" : "border-border hover:border-brand-primary"}`}><span className="grid size-7 shrink-0 place-items-center rounded-full border border-current text-xs">{String.fromCharCode(65 + optionIndex)}</span><span className="flex-1">{option}</span>{correct ? <CheckCircle2 size={19} /> : wrong ? <XCircle size={19} /> : null}</button>; })}</div>
        {submitted ? <div className={`mt-6 rounded-2xl p-4 ${isCorrect ? "bg-brand-secondary/10" : "bg-amber-500/10"}`}><p className={`font-bold ${isCorrect ? "text-brand-secondary" : "text-amber-700 dark:text-amber-300"}`}>{isCorrect ? "Correct" : "Not quite"}</p><p className="mt-1 text-sm leading-6 text-muted">{question.explanation}</p></div> : null}
        <div className="mt-6 flex justify-stretch sm:justify-end">{submitted ? <button type="button" onClick={nextQuestion} className="min-h-11 w-full rounded-xl bg-brand-primary px-5 text-sm font-bold text-white duration-200 transition-colors hover:bg-brand-primary-hover dark:text-brand-contrast sm:w-auto">{index === quiz.questions.length - 1 ? "See results" : "Next question"}</button> : <button type="button" onClick={checkAnswer} disabled={selected === null} className="min-h-11 w-full rounded-xl bg-brand-primary px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-brand-contrast sm:w-auto">Check answer</button>}</div>
      </section>
      <p className="mt-4 text-center text-sm text-muted">You can retry this quiz anytime. Wrong answers do not remove progress.</p>
    </div>
  );
}
