"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sanitizeRichText } from "@/components/admin/rich-text-editor/sanitizeRichText";
import Image from "next/image";
import { Check, ShieldCheck } from "lucide-react";
import { lessonImage } from "@/data/courseImages";
import RecordImageFallback from "@/components/shared/RecordImageFallback";
import { richTextActionButtonStyles } from "@/components/shared/richTextActionButtonStyles.jsx";
import AudioMedia from "@/components/admin/rich-text-editor/media/AudioMedia";
import ImageMedia from "@/components/admin/rich-text-editor/media/ImageMedia";
import VideoMedia from "@/components/admin/rich-text-editor/media/VideoMedia";

export function LessonIntro({ course, lesson }) {
  return (
    <div className="grid md:grid-cols-[.95fr_1.05fr]">
      <div className="relative h-[clamp(120px,23svh,270px)] overflow-hidden md:h-[min(60svh,420px)] lg:h-[min(76svh,620px)]">
        {lessonImage(lesson) ? <><Image src={lesson.image} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority /><div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent md:bg-gradient-to-r" /></> : <RecordImageFallback size={56} />}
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

const lessonRichTextClasses = [
  "[&_em]:italic [&_strong]:font-bold [&_u]:underline",
  "[&_a]:text-brand-primary [&_a]:underline",
  "[&>h2]:mt-8 [&>h2]:mb-3 [&>h2]:font-display [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:leading-tight [&>h2]:text-foreground",
  "[&>h3]:mt-6 [&>h3]:mb-2 [&>h3]:font-display [&>h3]:text-lg [&>h3]:font-bold [&>h3]:leading-snug [&>h3]:text-foreground",
  "[&>p+p]:mt-2",
  "[&_hr]:my-3 [&_hr]:h-0 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border dark:[&_hr]:border-gray-600",
  "[&>ul]:my-3 [&>ul]:list-disc [&>ul]:ps-6 [&>ol]:my-3 [&>ol]:list-decimal [&>ol]:ps-6 [&_li]:mb-1",
  "[&>[data-highlight-box]]:my-4 [&>[data-highlight-box]]:rounded-2xl [&>[data-highlight-box]]:border-s-4 [&>[data-highlight-box]]:border-brand-primary [&>[data-highlight-box]]:bg-brand-primary/10 [&>[data-highlight-box]]:px-5 [&>[data-highlight-box]]:py-4 [&>[data-highlight-box]]:font-semibold [&>[data-highlight-box]_p]:m-0",
  "[&>:is(h2,h3)[data-icon]]:before:me-2.5 [&>:is(h2,h3)[data-icon]]:before:inline-grid [&>:is(h2,h3)[data-icon]]:before:size-10 [&>:is(h2,h3)[data-icon]]:before:place-items-center [&>:is(h2,h3)[data-icon]]:before:rounded-xl [&>:is(h2,h3)[data-icon]]:before:border [&>:is(h2,h3)[data-icon]]:before:border-brand-primary/35 [&>:is(h2,h3)[data-icon]]:before:bg-brand-primary/10 [&>:is(h2,h3)[data-icon]]:before:font-sans [&>:is(h2,h3)[data-icon]]:before:text-lg [&>:is(h2,h3)[data-icon]]:before:text-brand-primary [&>:is(h2,h3)[data-icon]]:before:content-[attr(data-icon)]",
  "[&_[data-editor-media]]:my-5 [&_[data-editor-media]]:block [&_[data-editor-media]]:w-full [&_[data-media-grid]]:my-5 [&_[data-media-grid]]:block [&_[data-media-grid]]:w-full",
].join(" ");

function LessonMedia({ item, fill = false }) {
  const title = item.title || item.name || "";
  if (item.mediaType === "video") return <VideoMedia fill={fill} post={{ image: "" }} media={{ video: { src: item.src, youtubeId: item.youtubeId, title, playLabel: title, poster: item.poster } }} />;
  if (item.mediaType === "audio") return <AudioMedia compact={fill} language="en" media={{ audio: { src: item.src, type: item.mimeType, title, speaker: item.author, avatar: item.avatar } }} />;
  return <ImageMedia fill={fill} post={{ image: item.src }} media={{ imageAlt: item.alt || title, imageLabel: item.caption || title }} />;
}

function LessonMediaGrid({ layout, items }) {
  const columns = layout === "two" ? "sm:grid-cols-2 sm:auto-rows-[minmax(15rem,auto)]" : layout === "three" ? "sm:grid-cols-3 sm:auto-rows-[minmax(13rem,auto)]" : layout === "four" ? "sm:grid-cols-2 sm:auto-rows-[minmax(12rem,auto)]" : "sm:grid-cols-3 sm:auto-rows-[minmax(10rem,auto)]";
  const featured = layout === "featured-left" || layout === "featured-right";
  return <div className={`grid gap-3 ${columns}`}>{items.map((item, index) => {
    if (item?.kind !== "text" && !item?.src && !item?.youtubeId) return null;
    const position = !featured ? "" : index === 0 ? (layout === "featured-left" ? "sm:col-start-1 sm:col-span-2 sm:row-start-1 sm:row-span-2" : "sm:col-start-2 sm:col-span-2 sm:row-start-1 sm:row-span-2") : `${layout === "featured-left" ? "sm:col-start-3" : "sm:col-start-1"} ${index === 1 ? "sm:row-start-1" : "sm:row-start-2"}`;
    return <div key={index} className={`min-h-40 min-w-0 overflow-hidden rounded-2xl bg-surface ${position}`}>{item.kind === "text" ? <div className="p-5 text-foreground sm:p-6"><LessonBody value={item.html ?? item.text ?? ""} /></div> : <LessonMedia item={item} fill />}</div>;
  })}</div>;
}

function LessonBody({ value }) {
  const [html, setHtml] = useState("");
  const rootRef = useRef(null);
  const [mediaTargets, setMediaTargets] = useState([]);
  useEffect(() => { const timer = window.setTimeout(() => setHtml(sanitizeRichText(value)), 0); return () => window.clearTimeout(timer); }, [value]);
  useLayoutEffect(() => {
    if (!rootRef.current) return;
    rootRef.current.querySelectorAll("ul[data-columns], ol[data-columns]").forEach((list) => {
      if (list.dataset.columns !== "2" && list.dataset.columns !== "3") return;
      list.classList.add("grid", "gap-x-5", "gap-y-1");
      list.classList.add(list.dataset.columns === "2" ? "sm:grid-cols-2" : "sm:grid-cols-3");
    });
    const targets = [];
    rootRef.current.querySelectorAll("[data-editor-media], [data-media-grid]").forEach((element) => {
      if (element.hasAttribute("data-media-grid")) {
        let items = [];
        try { items = JSON.parse(element.dataset.items || "[]"); } catch { /* malformed saved layout */ }
        element.replaceChildren();
        targets.push({ element, type: "grid", layout: element.dataset.layout || "two", items: Array.isArray(items) ? items : [] });
      } else {
        const item = Object.fromEntries(["src", "youtubeId", "mediaType", "name", "title", "caption", "alt", "author", "avatar", "poster", "mimeType"].map((key) => [key, element.dataset[key] || ""]));
        element.replaceChildren();
        targets.push({ element, type: "single", item });
      }
    });
    // The portals render into the sanitized placeholders after React commits the HTML.
    setMediaTargets(targets);
  }, [html]);
  if (!/<[a-z][\s\S]*>/i.test(value || "")) return <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{value}</p>;
  return <><div ref={rootRef} className={`mt-3 text-sm leading-relaxed text-muted sm:text-base ${lessonRichTextClasses} ${richTextActionButtonStyles}`} dangerouslySetInnerHTML={{ __html: html }} />{mediaTargets.map((target, index) => target.element.isConnected && createPortal(target.type === "grid" ? <LessonMediaGrid layout={target.layout} items={target.items} /> : <LessonMedia item={target.item} />, target.element, index))}</>;
}

export function LessonIdea({ content }) {
  return (
    <div className="w-full p-5 sm:p-8 md:p-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-primary">The key idea</p>
        <h1 className="mt-2 font-display text-[clamp(1.45rem,3.6vw,2.5rem)] font-bold leading-tight">{content.idea}</h1>
        <LessonBody value={content.example} />
        {content.cue && <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-primary/20 bg-brand-primary/8 p-3 text-sm leading-relaxed sm:p-4"><Check className="mt-0.5 shrink-0 text-brand-primary" size={18} /><p>{content.cue}</p></div>}
      </div>
    </div>
  );
}
