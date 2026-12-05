"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ThemeSwitcher from "@/components/shared/ThemeSwitcher";
import QuizQuestion from "./QuizQuestion";
import QuizResults from "./QuizResults";
import LessonExitDialog from "./LessonExitDialog";
import "./LearningExperience.css";
import { ArrowRight, Check, X } from "lucide-react";
import { lessonComplete, lessonStepsComplete, lessonUnlocked, recordQuizAttempt, useLearningProgress } from "@/data/learningProgress";
import { getCourse } from "@/data/studentLearning";

const actionHover = "transition-[background-color,filter] duration-300 enabled:hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:enabled:hover:brightness-110";

export default function QuizExperience({ quiz, courseId, lessonId }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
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

  function closeQuiz() {
    if (currentLesson && lessonComplete(courseId, currentLesson, progress)) router.push(courseHref);
    else setExitOpen(true);
  }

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
  return (
    <div className="learning-layout flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <header className="learning-side-header mx-auto flex w-full max-w-4xl shrink-0 items-center gap-3 px-4 py-1.5 sm:gap-5 sm:px-8 sm:py-2">
        <button type="button" onClick={closeQuiz} aria-label="Close quiz" className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"><X size={20} /><span className="learning-rail-tooltip" aria-hidden="true">Close quiz</span></button>
        <div className="learning-quiz-progress h-2.5 flex-1 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-label="Quiz questions" aria-valuenow={finished ? quiz.questions.length : index} aria-valuemin={0} aria-valuemax={quiz.questions.length}><div className="learning-quiz-progress-fill h-full rounded-full bg-brand-primary transition-all duration-300" style={{ "--quiz-progress": `${finished ? 100 : (index / quiz.questions.length) * 100}%` }} /></div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted sm:text-sm">{finished ? "Done" : `${index + 1} / ${quiz.questions.length}`}</span>
        <ThemeSwitcher lesson />
      </header>
      <main className="learning-side-main mx-auto flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center px-4 pb-2 sm:px-8">
        {finished ? <QuizResults passed={passed} correctCount={correctCount} questionCount={quiz.questions.length} score={score} passingScore={quiz.passingScore} courseHref={courseHref} lessonHref={lessonHref} onRetry={retry} nextLessonHref={nextLesson ? `/dashboard/lessons/${courseId}/${nextLesson.id}` : null} nextLessonLocked={!canOpenNextLesson} /> : <QuizQuestion key={index} question={question} selected={selected} submitted={submitted} onSelect={setSelected} />}
      </main>
      {!finished && <footer className="learning-side-footer shrink-0 border-t border-border bg-surface px-4 py-1.5 sm:px-8 sm:py-2"><div className="learning-side-actions mx-auto flex max-w-4xl justify-end">{submitted ? <button type="button" onClick={nextQuestion} className={`min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm ${actionHover}`}><span className="lg:sr-only">{index === quiz.questions.length - 1 ? "See results" : "Continue"}</span><ArrowRight size={19} aria-hidden="true" className="hidden lg:block" /><span className="learning-rail-tooltip" aria-hidden="true">{index === quiz.questions.length - 1 ? "See results" : "Continue"}</span></button> : <button type="button" onClick={checkAnswer} disabled={selected === null} className={`min-h-10 rounded-xl bg-brand-primary px-4 text-xs font-bold text-[#f5f5f5] sm:min-h-11 sm:px-6 sm:text-sm disabled:cursor-not-allowed disabled:opacity-40 ${actionHover}`}><Check size={19} aria-hidden="true" className="hidden lg:block" /><span className="lg:sr-only">Check answer</span><span className="learning-rail-tooltip" aria-hidden="true">Check answer</span></button>}</div></footer>}
      {exitOpen && <LessonExitDialog quiz quizFinished={finished} onClose={() => setExitOpen(false)} onConfirm={() => router.push(courseHref)} />}
    </div>
  );
}
