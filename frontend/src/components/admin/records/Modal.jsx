"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockPageScroll } from "@/components/shared/lockPageScroll";
import "./Modal.css";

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
  return createPortal(<div className={`admin-modal-backdrop ${closing ? "admin-modal-out" : "admin-modal-in"}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><section ref={dialogRef} tabIndex={-1} role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} className={`admin-modal-panel ${panelClassName}`}>{children(close, closeWithTransition)}</section></div>, document.body);
}
