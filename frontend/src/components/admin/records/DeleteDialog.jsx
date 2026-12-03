"use client";

import { useRef } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./Modal";
import { ModalButton, ModalCloseButton } from "./ModalControls";
import "./DeleteDialog.css";

export default function DeleteDialog({ onClose, onConfirm }) {
  const cancelRef = useRef(null);
  return <Modal onClose={onClose} initialRef={cancelRef} alert titleId="admin-delete-title">{(close, closeWithTransition) => <><div className="admin-delete-intro"><ModalCloseButton label="Cancel deletion" onClick={close} /><span className="admin-delete-icon"><Trash2 size={26} strokeWidth={1.65} /></span><h2 id="admin-delete-title" className="admin-delete-title">Delete this item?</h2><p className="admin-delete-description">This action cannot be undone.</p></div><div className="admin-delete-actions"><ModalButton ref={cancelRef} onClick={close}>Cancel</ModalButton><ModalButton variant="danger" onClick={() => closeWithTransition(onConfirm)}><Trash2 size={15} />Delete</ModalButton></div></>}</Modal>;
}
