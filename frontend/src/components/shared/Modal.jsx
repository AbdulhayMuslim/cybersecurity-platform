"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import usePopupTransition from "@/components/shared/usePopupTransition";
import { popupBackdropMotion, popupPanelMotion } from "@/components/shared/dashboardMotion";

function useModalFocus(onClose, initialRef) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const prior = document.activeElement;
    const unlockPage = lockPageScroll();
    const timer = window.setTimeout(() => (initialRef?.current || dialogRef.current)?.focus(), 0);
    const keydown = (event) => {
      const modals = document.querySelectorAll("[data-admin-modal]");
      if (modals[modals.length - 1] !== dialogRef.current?.parentElement) return;
      if ([...document.querySelectorAll('[aria-modal="true"]')].at(-1) !== dialogRef.current) return;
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

export default function Modal({ onClose, onBeforeClose, children, initialRef, alert = false, titleId, descriptionId, panelClassName = "", aboveMedia = false }) {
  const { closing, close: closeWithTransition } = usePopupTransition(onClose);
  const close = () => { if (onBeforeClose?.() !== false) closeWithTransition(); };
  const dialogRef = useModalFocus(close, initialRef);
  return createPortal(<div data-admin-modal className={`fixed inset-0 ${aboveMedia ? "z-[190]" : "z-[150]"} grid touch-none place-items-center overscroll-none bg-[rgb(8_12_20_/.52)] p-2 backdrop-blur-[10px] backdrop-saturate-[.82] sm:p-6 ${popupBackdropMotion(closing)}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><section ref={dialogRef} tabIndex={-1} role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId} className={`relative max-h-[calc(100vh-1rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-[0_25px_50px_rgb(0_0_0_/.25)] outline-none sm:max-h-[calc(100vh-2rem)] sm:p-6 ${popupPanelMotion(closing)} ${panelClassName}`}>{children(close, closeWithTransition)}</section></div>, document.body);
}
