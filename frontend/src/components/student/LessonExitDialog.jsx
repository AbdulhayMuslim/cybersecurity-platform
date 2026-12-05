"use client";

import { useRef } from "react";
import { LogOut } from "lucide-react";
import Modal from "@/components/admin/records/Modal";
import { ModalButton, ModalCloseButton } from "@/components/admin/records/ModalControls";
import "./LessonExitDialog.css";

export default function LessonExitDialog({ quiz = false, quizFinished = false, onClose, onConfirm }) {
  const stayRef = useRef(null);
  const title = quiz ? "Leave this quiz?" : "Leave this lesson?";
  const description = quizFinished
    ? "This lesson is not complete yet. You can review the lesson or retry the quiz before leaving."
    : quiz
      ? "This lesson is not complete yet. Your answers in this quiz attempt will be lost."
      : "This lesson is not complete yet. Your place in the lesson will be lost.";

  return (
    <Modal onClose={onClose} initialRef={stayRef} alert titleId="lesson-exit-title">
      {(close, closeWithTransition) => (
        <>
          <div className="relative flex flex-col items-center text-center">
            <ModalCloseButton label="Keep learning" onClick={close} />
            <span className="mb-4 grid size-14 place-items-center rounded-2xl border border-brand-primary/20 bg-brand-primary/10 text-brand-primary shadow-[0_8px_20px_rgb(243_128_34_/.1)] sm:size-16">
              <LogOut size={26} strokeWidth={1.65} />
            </span>
            <h2 id="lesson-exit-title" className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
            <p className="mt-3 max-w-xs text-sm leading-7 text-muted">{description}</p>
          </div>
          <div className="lesson-exit-actions mt-6 grid grid-cols-2 gap-3">
            <ModalButton ref={stayRef} onClick={close}>Stay</ModalButton>
            <ModalButton variant="primary" onClick={() => closeWithTransition(onConfirm)}>Leave</ModalButton>
          </div>
        </>
      )}
    </Modal>
  );
}
