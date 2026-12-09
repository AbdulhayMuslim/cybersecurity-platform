"use client";

import AppButton from "@/components/shared/AppButton";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import CustomSelect from "@/components/shared/CustomSelect";
import { getQuiz } from "@/data/studentLearning";
import { toast } from "sonner";
import CourseImageField from "./CourseImageField";
import DeleteDialog from "@/components/shared/DeleteDialog";
import RecordModal from "./RecordModal";
import LessonQuizSection, { newQuestion, newQuiz } from "./LessonQuizSection";
import RichTextEditor from "../rich-text-editor/RichTextEditor";

const fieldClass = "mt-2 block min-h-11 w-full rounded-xl border border-border px-3.5 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)]";
const stepFieldClass = `${fieldClass} bg-gray-100 dark:bg-gray-900/60`;
const emptyStep = () => ({ title: "", body: "" });
const supportedQuestion = (question) => question.type === "Fill in the blank" ? { ...question, type: "Multiple choice", options: [question.acceptedAnswer || "", "", "", ""], answer: 0 } : question;

function initialSteps(record) {
  if (Array.isArray(record?.contentSteps)) return record.contentSteps;
  return record ? [] : [emptyStep()];
}

export default function LessonRecordEditor({ record, fields, onClose, onSave }) {
  const courseField = fields.find((field) => field.name === "course");
  const courses = courseField?.courses ?? [];
  const quizRecords = courseField?.quizRecords ?? [];
  const [activeTab, setActiveTab] = useState("lesson");
  const [quizzes, setQuizzes] = useState(() => {
    const matching = quizRecords.filter((quiz) => record?.id && quiz.courseId === record.courseId && (quiz.lessonId === record.id.split("/").at(-1) || quiz.lesson === record.title));
    return matching.map((quiz) => ({ ...quiz, questions: (quiz.questionsData ?? getQuiz(quiz.courseId, quiz.lessonId, quiz.id?.split("/").at(-1) || "knowledge-check")?.questions ?? [newQuestion()]).map(supportedQuestion) }));
  });
  const [values, setValues] = useState(() => ({
    title: record?.title ?? "",
    course: record?.course ?? courses[0]?.title ?? "",
    status: record?.status ?? "Draft",
    image: record?.image ?? "",
    contentSteps: initialSteps(record),
  }));
  const [initialDraft] = useState({ values, quizzes });
  const dirty = JSON.stringify({ values, quizzes }) !== JSON.stringify(initialDraft);
  const [processingImage, setProcessingImage] = useState(false);
  const [deletingStep, setDeletingStep] = useState(null);
  const [draggedStep, setDraggedStep] = useState(null);
  const [dropTargetStep, setDropTargetStep] = useState(null);
  const dragSourceRef = useRef(null);
  const dropTargetRef = useRef(null);
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const updateStep = (index, key, value) => setValues((current) => ({ ...current, contentSteps: current.contentSteps.map((step, at) => at === index ? { ...step, [key]: value } : step) }));
  const moveStep = (from, to) => {
    if (from === to || from < 0 || to < 0 || from >= values.contentSteps.length || to >= values.contentSteps.length) return;
    setValues((current) => {
      const contentSteps = [...current.contentSteps];
      const [moved] = contentSteps.splice(from, 1);
      contentSteps.splice(to, 0, moved);
      return { ...current, contentSteps };
    });
    setDraggedStep(null);
    setDropTargetStep(null);
  };
  const startStepDrag = (event, index) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragSourceRef.current = index;
    dropTargetRef.current = index;
    setDraggedStep(index);
    setDropTargetStep(index);
  };
  const trackStepDrag = (event) => {
    if (dragSourceRef.current === null) return;
    const scrollArea = event.currentTarget.closest("[data-record-modal-content]");
    const bounds = scrollArea?.getBoundingClientRect();
    if (bounds) {
      if (event.clientY < bounds.top + 44) scrollArea.scrollBy(0, -18);
      else if (event.clientY > bounds.bottom - 44) scrollArea.scrollBy(0, 18);
    }
    const card = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-lesson-step-index]");
    const target = Number(card?.dataset.lessonStepIndex);
    if (card && Number.isInteger(target)) { dropTargetRef.current = target; setDropTargetStep(target); }
  };
  const finishStepDrag = () => {
    if (dragSourceRef.current !== null && dropTargetRef.current !== null) moveStep(dragSourceRef.current, dropTargetRef.current);
    dragSourceRef.current = null;
    dropTargetRef.current = null;
    setDraggedStep(null);
    setDropTargetStep(null);
  };
  const save = async () => {
    if (!values.title.trim() || !values.contentSteps.every((step) => step.title.trim())) { setActiveTab("lesson"); toast.error("Add a lesson title and a title for every step."); return false; }
    if (quizzes.some((quiz) => !quiz.questions.length || quiz.questions.some((question) => !question.prompt.trim() || (question.type === "True / false" ? false : question.options.length < 2 || question.options.some((option) => !option.trim()) || question.answer < 0 || question.answer >= question.options.length)))) { setActiveTab("quizzes"); toast.error("Complete each question and its answer."); return false; }
    const course = courses.find((item) => item.title === values.course);
    const lesson = { ...values, id: record?.id || crypto.randomUUID(), title: values.title.trim(), courseId: course?.id, steps: values.contentSteps.length };
    const saved = await onSave(lesson);
    if (saved === false) return false;
    await courseField?.saveQuizzes?.({ ...lesson, _recordId: saved._recordId }, quizzes);
  };

  const selectTab = (tab) => {
    if (tab === "quizzes") {
      setQuizzes((current) => {
        if (!current.length) return [newQuiz()];
        if (current[0].questions?.length) return current;
        return current.map((quiz, index) => index === 0 ? { ...quiz, questions: [newQuestion()] } : quiz);
      });
    }
    setActiveTab(tab);
  };

  const switcher = <div role="tablist" aria-label="Lesson editor sections" className="relative isolate flex w-full min-w-0 overflow-hidden rounded-xl border border-admin-border bg-admin-card p-1 sm:w-auto">
    <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1 top-1 z-0 rounded-lg bg-admin-brand shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ width: "calc((100% - .5rem) / 2)", transform: activeTab === "quizzes" ? "translateX(100%)" : "translateX(0)" }} />
    {[{ id: "lesson", label: "Lesson" }, { id: "quizzes", label: `Questions${quizzes[0]?.questions?.length ? ` (${quizzes[0].questions.length})` : ""}` }].map((tab) => <AppButton key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => selectTab(tab.id)} className={`relative z-10 min-h-7 min-w-0 flex-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors duration-300 ease-out sm:min-w-[7.5rem] sm:px-3 ${activeTab === tab.id ? "!text-white" : "text-admin-muted hover:text-admin-heading"}`}>{tab.label}</AppButton>)}
  </div>;
  return <><RecordModal title={record ? "Edit lesson" : "New lesson"} headerActions={switcher} scrollKey={activeTab} onClose={onClose} onSave={save} dirty={dirty} saveDisabled={processingImage || !courses.length} wide>{(firstFieldRef) =>
    <div key={activeTab} className="motion-safe:animate-[admin-editor-tab-in_.24s_ease-out_both]">{activeTab === "quizzes" ? <LessonQuizSection quizzes={quizzes} onChange={setQuizzes} /> : <div className="space-y-5">
      <div data-lesson-details className="grid gap-4 lg:grid-cols-2">
        <section className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-gray-100 p-4 dark:bg-gray-800 sm:p-5">
          <label className="min-w-0 text-xs font-semibold text-foreground"><span>Lesson title</span><input ref={firstFieldRef} required value={values.title} onChange={(event) => update("title", event.target.value)} className={`${fieldClass} bg-white/80 dark:bg-gray-700`} /></label>
          <div className="grid gap-4">
            <div className="min-w-0 text-xs font-semibold text-foreground"><span>Course</span><CustomSelect portal subtleFocus ariaLabel="Course" options={courses.map((course) => course.title)} value={values.course} onChange={(value) => update("course", value)} className="mt-2 [&_button]:bg-white/80 [&_button]:font-normal dark:[&_button]:bg-gray-700" /></div>
            <div className="min-w-0 text-xs font-semibold text-foreground"><span>Publish status</span><CustomSelect portal subtleFocus ariaLabel="Publish status" options={["Draft", "Published"]} value={values.status} onChange={(value) => update("status", value)} className="mt-2 [&_button]:bg-white/80 [&_button]:font-normal dark:[&_button]:bg-gray-700" /></div>
          </div>
        </section>
        <section className="min-w-0 rounded-2xl border border-border bg-gray-100 p-4 dark:bg-gray-800 sm:p-5"><CourseImageField field={{ label: "Image" }} value={values.image} onChange={(value) => update("image", value)} onProcessingChange={setProcessingImage} surfaceClassName="bg-white/80 dark:bg-gray-900/60" fillHeight /></section>
      </div>
      <section className="space-y-4 rounded-2xl border border-border bg-gray-100 p-4 dark:bg-gray-800 sm:p-5">
        <h3 className="text-sm font-semibold">Learning content</h3>
        {values.contentSteps.map((step, index) => <div key={index} data-lesson-step-index={index} className={`rounded-xl border p-3 shadow-[0_8px_24px_rgb(15_23_42_/.08)] dark:shadow-[0_8px_24px_rgb(0_0_0_/.2)] sm:p-4 ${dropTargetStep === index && draggedStep !== index ? "border-brand-primary bg-brand-primary/10" : "border-border bg-white/80 dark:bg-gray-600/35"}`}><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2"><AppButton type="button" onPointerDown={(event) => startStepDrag(event, index)} onPointerMove={trackStepDrag} onPointerUp={finishStepDrag} onPointerCancel={finishStepDrag} aria-label={`Drag to reorder step ${index + 1}`} className="grid size-8 touch-none cursor-grab place-items-center rounded-lg border border-border text-muted active:cursor-grabbing"><GripVertical size={16} /></AppButton><AppButton type="button" disabled={index === 0} onClick={() => moveStep(index, index - 1)} aria-label={`Move step ${index + 1} up`} className="grid size-8 place-items-center rounded-lg border border-border text-muted hover:border-brand-primary hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp size={15} /></AppButton><AppButton type="button" disabled={index === values.contentSteps.length - 1} onClick={() => moveStep(index, index + 1)} aria-label={`Move step ${index + 1} down`} className="grid size-8 place-items-center rounded-lg border border-border text-muted hover:border-brand-primary hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"><ArrowDown size={15} /></AppButton><h4 className="text-xs font-semibold">Step {index + 1}</h4></div><AppButton type="button" onClick={() => setDeletingStep(index)} aria-label={`Remove step ${index + 1}`} className="grid size-8 place-items-center rounded-lg border border-red-500/30 text-red-500 hover:border-red-500 dark:border-red-500/65 dark:hover:border-red-500"><Trash2 size={15} /></AppButton></div><label className="mt-3 block text-xs font-semibold">Step title<input required value={step.title} onChange={(event) => updateStep(index, "title", event.target.value)} className={stepFieldClass} /></label><div className="mt-3 text-xs font-semibold"><span className="mb-2 block">Content</span><RichTextEditor className="!bg-gray-100 dark:!bg-gray-900/60" language="en" interfaceLanguage="en" value={step.body} onChange={(value) => updateStep(index, "body", value)} /></div></div>)}
        <AppButton type="button" onClick={() => update("contentSteps", [...values.contentSteps, emptyStep()])} className="cms-add-step inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border bg-white/80 px-3 text-xs font-semibold text-brand-primary hover:border-brand-primary dark:bg-gray-900/60"><Plus size={15} /> Add step</AppButton>
      </section>
    </div>}</div>
  }</RecordModal>{deletingStep !== null && <DeleteDialog title={`Delete step ${deletingStep + 1}?`} description="This step will be removed from the lesson." onClose={() => setDeletingStep(null)} onConfirm={() => { update("contentSteps", values.contentSteps.filter((_, index) => index !== deletingStep)); setDeletingStep(null); }} />}</>;
}
