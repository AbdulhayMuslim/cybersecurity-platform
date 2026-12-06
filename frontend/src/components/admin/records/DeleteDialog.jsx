"use client";

import { useRef } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./Modal";
import { ModalButton, ModalCloseButton } from "./ModalControls";

export default function DeleteDialog({ onClose, onConfirm, title = "Delete this item?", description = "This action cannot be undone." }) {
  const cancelRef = useRef(null);
  return <Modal onClose={onClose} initialRef={cancelRef} alert titleId="admin-delete-title">{(close, closeWithTransition) => <><div className="relative flex flex-col items-center text-center"><ModalCloseButton label="Cancel deletion" onClick={close} /><span className="mb-4 grid size-14 place-items-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 shadow-[0_8px_20px_rgb(239_68_68_/.1)] sm:mb-5 sm:size-16"><Trash2 size={26} strokeWidth={1.65} /></span><h2 id="admin-delete-title" className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2><p className="mt-3 max-w-xs text-[.8125rem] leading-7 text-muted">{description}</p></div><div className="mt-6 grid grid-cols-2 gap-3"><ModalButton ref={cancelRef} onClick={close}>Cancel</ModalButton><ModalButton variant="danger" onClick={() => closeWithTransition(onConfirm)}><Trash2 size={15} />Delete</ModalButton></div></>}</Modal>;
}
