import { learningPanelEnter } from "./learningStyles";
import AnswerOption from "./AnswerOption";

export default function QuizQuestion({ question, selected, submitted, onSelect }) {
  const isCorrect = selected === question.answer;
  return (
    <section className={`${learningPanelEnter} flex h-full min-h-0 max-h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-lg lg:h-auto`}>
      <div className="m-2 min-h-0 flex-1 overflow-y-auto p-4 [scrollbar-gutter:stable] [scrollbar-width:thin] sm:p-6 lg:max-h-[calc(100svh-4rem)]">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Knowledge check</p>
        <h1 className="mt-2 font-display text-[clamp(1.125rem,2.3vw,1.65rem)] font-bold leading-tight">{question.prompt}</h1>
        <div role="group" aria-label={question.prompt} className="mt-3 grid gap-2 sm:mt-4">
          {question.options.map((option, index) => <AnswerOption key={option} option={option} index={index} selected={selected} submitted={submitted} correctAnswer={question.answer} onSelect={onSelect} />)}
        </div>
        {submitted && <p role="status" className={`${learningPanelEnter} mt-2 rounded-xl px-4 py-2 text-sm leading-snug ${isCorrect ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
          <strong>{isCorrect ? "Correct. " : "Not quite. "}</strong>{question.explanation}
        </p>}
      </div>
    </section>
  );
}
