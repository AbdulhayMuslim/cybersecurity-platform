"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function CustomSelect({ options, value, defaultValue, onChange, ariaLabel, className = "" }) {
  const normalized = options.map((option) => typeof option === "string" ? { value: option, label: option } : option);
  const [internalValue, setInternalValue] = useState(defaultValue ?? normalized[0]?.value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selectedValue = value ?? internalValue;
  const selected = normalized.find((option) => option.value === selectedValue) ?? normalized[0];

  useEffect(() => {
    const close = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, []);

  const choose = (nextValue) => {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
  };

  return <div ref={rootRef} className={`relative ${className}`}>
    <button type="button" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)} className={`flex min-h-11 w-full items-center justify-between gap-4 rounded-xl border bg-surface px-4 text-left text-sm font-medium outline-none transition duration-200 ${open ? "border-brand-primary ring-2 ring-brand-primary/20" : "border-border hover:border-brand-primary/60"}`}>
      <span className="truncate">{selected?.label}</span><ChevronDown size={16} className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180 text-brand-primary" : "text-muted"}`} />
    </button>
    <div role="listbox" aria-label={ariaLabel} aria-hidden={!open} className={`absolute right-0 top-[calc(100%+.5rem)] z-50 min-w-full origin-top overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-[0_16px_40px_rgb(0_0_0_/.2)] transition duration-200 ease-out ${open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-1 scale-[.98] opacity-0"}`}>
      {normalized.map((option) => {
        const active = option.value === selectedValue;
        return <button key={option.value} type="button" role="option" aria-selected={active} tabIndex={open ? 0 : -1} onClick={() => choose(option.value)} className={`flex min-h-10 w-full items-center justify-between gap-4 whitespace-nowrap rounded-lg px-3 text-left text-sm transition-colors ${active ? "bg-brand-primary/15 font-semibold text-brand-primary" : "text-foreground hover:bg-foreground/10"}`}><span>{option.label}</span>{active && <Check size={15} />}</button>;
      })}
    </div>
  </div>;
}
