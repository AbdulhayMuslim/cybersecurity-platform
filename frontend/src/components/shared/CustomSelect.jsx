"use client";

import AppButton from "@/components/shared/AppButton";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { dropdownExitDuration, dropdownMotion } from "@/components/shared/dashboardMotion";

export default function CustomSelect({ options, value, defaultValue, onChange, ariaLabel, className = "", portal = false, subtleFocus = false }) {
  const normalized = options.map((option) => typeof option === "string" ? { value: option, label: option } : option);
  const [internalValue, setInternalValue] = useState(defaultValue ?? normalized[0]?.value);
  const [open, setOpen] = useState(false);
  const [portalMounted, setPortalMounted] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const selectedValue = value ?? internalValue;
  const selected = normalized.find((option) => option.value === selectedValue) ?? normalized[0];

  useEffect(() => {
    if (!portal || open || !portalMounted) return;
    const timer = window.setTimeout(() => setPortalMounted(false), dropdownExitDuration);
    return () => window.clearTimeout(timer);
  }, [open, portal, portalMounted]);

  useEffect(() => {
    const close = (event) => { if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, []);

  useEffect(() => {
    if (!open || !portal) return;
    const position = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const height = Math.min(normalized.length * 40 + Math.max(0, normalized.length - 1) * 4 + 12, window.innerHeight * .5);
      const below = rect.bottom + 8 + height <= window.innerHeight - 8;
      setMenuPosition({ left: rect.left, top: below ? rect.bottom + 8 : Math.max(8, rect.top - 8 - height), width: rect.width });
    };
    const frame = requestAnimationFrame(position);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", position); window.removeEventListener("scroll", position, true); };
  }, [open, portal, normalized.length]);

  const choose = (nextValue) => {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
  };
  const handleMenuEscape = (event) => {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    setOpen(false);
    rootRef.current?.querySelector("button")?.focus();
  };

  const menu = <div ref={menuRef} role="listbox" aria-label={ariaLabel} aria-hidden={!open} inert={!open} onKeyDown={handleMenuEscape} style={portal ? { position: "fixed", left: menuPosition?.left ?? 0, top: menuPosition?.top ?? 0, width: menuPosition?.width ?? 0, maxHeight: "50vh", overflowY: "auto" } : undefined} className={`${portal ? "z-[170]" : "absolute right-0 top-[calc(100%+.5rem)] z-50 min-w-full"} flex flex-col gap-1 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-[0_16px_40px_rgb(0_0_0_/.2)] ${dropdownMotion(open)}`}>
    {normalized.map((option) => {
      const active = option.value === selectedValue;
      return <AppButton key={option.value} type="button" role="option" aria-selected={active} tabIndex={open ? 0 : -1} onClick={() => choose(option.value)} className={`flex min-h-10 w-full items-center justify-between gap-4 whitespace-nowrap rounded-lg px-3 text-left text-sm transition-colors ${active ? "bg-brand-primary/15 font-semibold text-brand-primary" : "text-foreground hover:bg-foreground/10"}`}><span>{option.label}</span>{active && <Check size={15} />}</AppButton>;
    })}
  </div>;

  return <div ref={rootRef} onKeyDown={handleMenuEscape} className={`relative ${className}`}>
    <AppButton type="button" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} onClick={() => { if (!open && portal) setPortalMounted(true); setOpen((current) => !current); }} className={`flex min-h-11 w-full items-center justify-between gap-4 rounded-xl border bg-surface px-4 text-left text-sm font-medium outline-none transition duration-150 ${subtleFocus ? "focus-visible:border-brand-primary/70 focus-visible:shadow-[0_0_0_1px_rgb(243_128_34_/.12)]" : ""} ${open ? "border-brand-primary/70 shadow-[0_0_0_1px_rgb(243_128_34_/.12)]" : "border-border hover:border-brand-primary/60"}`}>
      <span className="truncate">{selected?.label}</span><ChevronDown size={16} className={`shrink-0 transition-transform duration-150 ${open ? "rotate-180 text-brand-primary" : "text-muted"}`} />
    </AppButton>
    {portal ? (portalMounted && menuPosition ? createPortal(menu, document.body) : null) : menu}
  </div>;
}
