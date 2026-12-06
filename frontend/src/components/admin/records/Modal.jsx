"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockPageScroll } from "@/components/shared/lockPageScroll";

function useModalFocus(onClose, initialRef) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const prior = document.activeElement;
    const unlockPage = lockPageScroll();
    const timer = window.setTimeout(() => (initialRef?.current || dialogRef.current)?.focus(), 0);
    const keydown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = [...dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])')];
      if (!focusables.length) return;
      const first = focusables[0], last = focusables.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", keydown);
      unlockPage();
      prior?.focus?.();
    };
  }, [initialRef]);
  return dialogRef;
}

export default function Modal({ onClose, children, initialRef, alert = false, titleId, panelClassName = "" }) {
  const [closing, setClosing] = useState(false);
  const closeWithTransition = (callback) => { if (closing) return; setClosing(true); window.setTimeout(() => { callback?.(); onClose(); }, 200); };
  const close = () => closeWithTransition();
  const dialogRef = useModalFocus(close, initialRef);
  return createPortal(<div className={`fixed inset-0 z-[150] grid touch-none place-items-center overscroll-none bg-[rgb(8_12_20_/.52)] p-4 backdrop-blur-[10px] backdrop-saturate-[.82] sm:p-6 ${closing ? "animate-[admin-backdrop-out_.2s_ease-in_both]" : "animate-[admin-backdrop-in_.22s_cubic-bezier(.22,1,.36,1)_both]"}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><section ref={dialogRef} tabIndex={-1} role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} className={`relative max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-[0_25px_50px_rgb(0_0_0_/.25)] outline-none sm:p-6 ${closing ? "animate-[admin-panel-out_.2s_ease-in_both]" : "animate-[admin-panel-in_.22s_cubic-bezier(.22,1,.36,1)_both]"} motion-reduce:![animation-duration:1ms] ${panelClassName}`}>{children(close, closeWithTransition)}</section></div>, document.body);
}
