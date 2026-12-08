"use client";

import AppButton from "@/components/shared/AppButton";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, Replace, Trash2 } from "lucide-react";
import { courseImages } from "@/data/courseImages";
import MediaPickerModal from "@/components/admin/MediaPickerModal";

const builtInImages = Object.entries(courseImages).map(([id, url]) => ({ id: `built-in-${id}`, url, name: id.replaceAll("-", " "), type: "image" }));

export default function CourseImageField({ field, value, onChange, onProcessingChange, surfaceClassName = "bg-background", fillHeight = false }) {
  const [picking, setPicking] = useState(false);

  return <div className={`col-span-full text-xs font-semibold text-foreground ${fillHeight ? "flex h-full min-h-0 flex-col" : "block"}`}>
    <span>{field.label}</span>
    {value ? <div className={`relative mt-2 overflow-hidden rounded-xl border border-border ${fillHeight ? "h-48 lg:h-auto lg:min-h-0 lg:flex-1" : "aspect-[16/7]"} ${surfaceClassName}`}>
      <Image src={value} alt="" fill sizes="(max-width: 640px) 100vw, 34rem" unoptimized={value.startsWith("data:")} className="object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-3 pb-3 pt-10">
        <AppButton type="button" onClick={() => setPicking(true)} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 text-[.65rem] font-semibold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/25"><Replace size={13} /> Replace</AppButton>
        <AppButton type="button" onClick={() => onChange("")} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-red-300/50 bg-red-600/75 px-3 text-[.65rem] font-semibold text-white transition hover:bg-red-600"><Trash2 size={13} /> Remove</AppButton>
      </div>
    </div> : <AppButton type="button" onClick={() => setPicking(true)} className={`mt-2 grid w-full place-items-center content-center gap-1.5 rounded-xl border-2 border-dashed border-border p-4 text-center text-brand-primary transition-[border-color,background-color] duration-200 hover:border-brand-primary hover:bg-brand-primary/10 ${fillHeight ? "h-48 lg:h-auto lg:min-h-0 lg:flex-1" : "min-h-28"} ${surfaceClassName}`}><ImagePlus size={24} /><strong className="text-xs text-foreground">Choose from media library</strong></AppButton>}
    {picking && <MediaPickerModal acceptedKinds={["image"]} additionalItems={builtInImages} onClose={() => setPicking(false)} onSelect={(item) => { onChange(item.url); setPicking(false); }} onProcessingChange={onProcessingChange} />}
  </div>;
}
