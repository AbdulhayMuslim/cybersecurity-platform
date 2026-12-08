"use client";
import { useEffect, useState } from "react";
import { sanitizeRichText } from "@/components/admin/rich-text-editor/sanitizeRichText";
import Image from "next/image";
import { Check, Lightbulb, ShieldCheck } from "lucide-react";
import { courseImages } from "@/data/courseImages";

export function LessonIntro({ course, lesson }) {
  return (
    <div className="grid md:grid-cols-[.95fr_1.05fr]">
      <div className="relative h-[clamp(120px,23svh,270px)] overflow-hidden md:h-[min(60svh,420px)] lg:h-[min(76svh,620px)]">
        <Image src={lesson.image || course.image || courseImages[course.id] || "/course-art/browsing.jpg"} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent md:bg-gradient-to-r" />
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10">
        <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-brand-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-primary">
          <ShieldCheck size={15} /> Lesson {course.lessons.findIndex((item) => item.id === lesson.id) + 1}
        </span>
        <p className="text-sm font-semibold text-muted">{course.title}</p>
        <h1 className="mt-2 font-display text-[clamp(1.5rem,4vw,2.7rem)] font-bold leading-tight">{lesson.title}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">{lesson.description}</p>
        <p className="mt-5 text-xs font-semibold text-brand-primary sm:text-sm">Learn a skill · Take the quiz</p>
      </div>
    </div>
  );
}

function LessonBody({ value }) {
  const [html, setHtml] = useState("");
  useEffect(() => { const timer = window.setTimeout(() => setHtml(sanitizeRichText(value)), 0); return () => window.clearTimeout(timer); }, [value]);
  if (!/<[a-z][\s\S]*>/i.test(value || "")) return <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{value}</p>;
  return <div className="mt-3 text-sm leading-relaxed text-muted sm:text-base [&_a]:text-brand-primary [&_a]:underline [&_h2]:font-bold [&_h3]:font-bold [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function LessonIdea({ content }) {
  return (
    <div className="grid md:grid-cols-[.9fr_1.1fr]">
      <div className="relative flex min-h-[clamp(120px,22svh,220px)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#087eb3] via-[#155b9d] to-[#263074] p-5 text-white md:min-h-[min(60svh,420px)]">
        <div aria-hidden="true" className="absolute -right-12 -top-12 size-48 rounded-full border-[28px] border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-16 -left-12 size-52 rounded-full bg-white/10" />
        <div className="relative grid size-20 place-items-center rounded-xl border border-white/35 bg-white/15 shadow-xl backdrop-blur sm:size-28"><Lightbulb size={42} strokeWidth={1.7} /></div>
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-8 md:p-10">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">The key idea</p>
        <h1 className="mt-2 font-display text-[clamp(1.45rem,3.6vw,2.5rem)] font-bold leading-tight">{content.idea}</h1>
        <LessonBody value={content.example} />
        {content.cue && <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-primary/20 bg-brand-primary/8 p-3 text-sm leading-relaxed sm:p-4"><Check className="mt-0.5 shrink-0 text-brand-primary" size={18} /><p>{content.cue}</p></div>}
      </div>
    </div>
  );
}
