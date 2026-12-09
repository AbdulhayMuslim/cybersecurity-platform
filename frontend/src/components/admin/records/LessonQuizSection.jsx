"use client";

import AppButton from "@/components/shared/AppButton";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import CustomSelect from "@/components/shared/CustomSelect";
import DeleteDialog from "@/components/shared/DeleteDialog";

export const newQuestion = () => ({ id: crypto.randomUUID(), type: "Multiple choice", prompt: "", options: ["", ""], answer: 0 });
export const newQuiz = () => ({ id: crypto.randomUUID(), title: "Knowledge check", status: "Draft", passingScore: 80, questions: [newQuestion()] });

const inputClass = "mt-2 min-h-11 w-full rounded-xl border border-(--editor-field-border) bg-(--editor-input) px-3.5 py-2 text-sm font-normal text-admin-heading outline-none focus:border-admin-brand";
const questionTypes = ["Multiple choice", "True / false"];

export default function LessonQuizSection({ quizzes, onChange }) {
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(0);
  const activeQuizIndex = activeQuiz < quizzes.length ? activeQuiz : 0;
  const quiz = quizzes[activeQuizIndex];
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const setQuiz = (changes) => {
    if (!quiz) return;
    onChange(quizzes.map((item, index) => index === activeQuizIndex ? { ...item, ...changes } : item));
  };
  const updateQuestion = (index, changes) => setQuiz({ questions: questions.map((question, at) => at === index ? { ...question, ...changes } : question) });
  const addQuestion = () => quiz ? setQuiz({ questions: [...questions, newQuestion()] }) : onChange([newQuiz()]);
  const removeAnswer = (questionIndex, answerIndex) => {
    const question = questions[questionIndex];
    if (!question) return;
    if (question.options.length <= 2) return;
    const options = question.options.filter((_, index) => index !== answerIndex);
    const answer = question.answer === answerIndex ? 0 : question.answer > answerIndex ? question.answer - 1 : question.answer;
    updateQuestion(questionIndex, { options, answer });
  };
  const confirmDeleteQuestion = () => {
    const remaining = questions.filter((question) => question.id !== deletingQuestion);
    if (!quiz) return;
    if (remaining.length || quizzes.length === 1) {
      onChange(quizzes.map((item, index) => index === activeQuizIndex ? { ...item, questions: remaining.length ? remaining : [newQuestion()] } : item));
    } else {
      onChange(quizzes.filter((_, index) => index !== activeQuizIndex));
      setActiveQuiz(Math.max(0, activeQuizIndex - 1));
    }
    setDeletingQuestion(null);
  };
  return <section data-lesson-questions className="space-y-4 rounded-2xl border border-admin-border bg-admin-card p-4 sm:p-5">
    <h3 className="text-sm font-semibold text-admin-heading">Lesson questions</h3>
    {quizzes.length > 1 && <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lesson quizzes">{quizzes.map((item, index) => <AppButton key={item._recordId || item.id || index} type="button" role="tab" aria-selected={activeQuizIndex === index} onClick={() => setActiveQuiz(index)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${activeQuizIndex === index ? "border-admin-brand bg-admin-brand-soft text-admin-brand" : "border-admin-border text-admin-muted hover:border-admin-brand"}`}>{item.title || `Quiz ${index + 1}`}</AppButton>)}</div>}
    {quiz && <>
      <div className="grid gap-4 rounded-xl border border-admin-border bg-admin-control-soft p-4 sm:grid-cols-2">
        <div className="text-xs font-semibold text-admin-heading">Publish status<CustomSelect portal subtleFocus ariaLabel="Question collection publish status" value={quiz.status} options={["Draft", "Published"]} onChange={(status) => setQuiz({ status })} className="mt-2" /></div>
        <label className="text-xs font-semibold text-admin-heading">Passing score (%)<input required type="number" min="0" max="100" value={quiz.passingScore} onChange={(event) => setQuiz({ passingScore: Number(event.target.value) })} className={inputClass} /></label>
      </div>
      <div className="space-y-4">{questions.map((question, index) => <div key={question.id} className="space-y-3 rounded-xl border border-admin-border bg-admin-control-soft p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold text-admin-heading">Question {index + 1}</h4><AppButton type="button" aria-label={`Remove question ${index + 1}`} onClick={() => setDeletingQuestion(question.id)} className="grid size-8 place-items-center rounded-lg border border-red-500/50 text-red-500 hover:border-red-500"><Trash2 size={16} /></AppButton></div>
        <div className="text-xs font-semibold text-admin-heading">Question type<CustomSelect portal subtleFocus ariaLabel={`Question ${index + 1} type`} value={question.type || "Multiple choice"} options={questionTypes} onChange={(type) => updateQuestion(index, type === "True / false" ? { type, answer: 0, choiceOptions: question.options, options: ["True", "False"] } : { type, answer: 0, options: question.choiceOptions?.length >= 2 ? question.choiceOptions : ["", ""] })} className="mt-2" /></div>
        <label className="block text-xs font-semibold text-admin-heading">Question<input required value={question.prompt} onChange={(event) => updateQuestion(index, { prompt: event.target.value })} className={inputClass} /></label>
        {(question.type || "Multiple choice") === "Multiple choice" && <>
          <div className="grid gap-3 sm:grid-cols-2">{question.options.map((option, optionIndex) => <div key={optionIndex} className="flex items-end gap-2"><label className="min-w-0 flex-1 text-xs font-semibold text-admin-heading">Answer {optionIndex + 1}<input required value={option} onChange={(event) => updateQuestion(index, { options: question.options.map((item, at) => at === optionIndex ? event.target.value : item) })} className={inputClass} /></label><AppButton type="button" disabled={question.options.length <= 2} aria-label={`Remove answer ${optionIndex + 1}`} onClick={() => removeAnswer(index, optionIndex)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-red-500/40 text-red-500 hover:border-red-500 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 size={16} /></AppButton></div>)}</div>
          <AppButton type="button" onClick={() => updateQuestion(index, { options: [...question.options, ""] })} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-admin-border bg-(--editor-input) px-3 text-xs font-semibold text-admin-brand hover:border-admin-brand"><Plus size={15} /> Add answer</AppButton>
          <div className="text-xs font-semibold text-admin-heading">Correct answer<CustomSelect portal subtleFocus ariaLabel={`Question ${index + 1} correct answer`} value={String(question.answer)} options={question.options.map((_, at) => ({ label: `Answer ${at + 1}`, value: String(at) }))} onChange={(answer) => updateQuestion(index, { answer: Number(answer) })} className="mt-2" /></div>
        </>}
        {question.type === "True / false" && <div className="text-xs font-semibold text-admin-heading">Correct answer<CustomSelect portal subtleFocus ariaLabel={`Question ${index + 1} correct true or false answer`} value={String(question.answer)} options={[{ label: "True", value: "0" }, { label: "False", value: "1" }]} onChange={(answer) => updateQuestion(index, { answer: Number(answer), options: ["True", "False"] })} className="mt-2" /></div>}
      </div>)}</div>
    </>}
    <AppButton type="button" onClick={addQuestion} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-admin-border bg-(--editor-input) px-3 text-xs font-semibold text-admin-brand hover:border-admin-brand"><Plus size={15} /> Add question</AppButton>
    {deletingQuestion !== null && <DeleteDialog title={`Delete question ${questions.findIndex((question) => question.id === deletingQuestion) + 1}?`} description="This question will be removed from the lesson." onClose={() => setDeletingQuestion(null)} onConfirm={confirmDeleteQuestion} />}
  </section>;
}
