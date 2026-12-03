"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import Modal from "./Modal";
import "./RecordModal.css";

// The CMS collection-modal shell: every record form shares this frame.
export default function RecordModal({ title, onClose, onSave, children }) {
  const firstFieldRef = useRef(null);
  return <Modal onClose={onClose} initialRef={firstFieldRef} titleId="admin-record-modal-title" panelClassName="admin-collection-modal">{(close, closeWithTransition) => <form className="admin-collection-form" onSubmit={(event) => { event.preventDefault(); closeWithTransition(onSave); }}>
    <header className="admin-collection-header"><h2 id="admin-record-modal-title">{title}</h2><button type="button" className="admin-collection-close" onClick={close} aria-label="Close"><X size={17} /></button></header>
    <div className="admin-collection-body">{children(firstFieldRef)}</div>
    <footer className="admin-collection-footer"><button type="button" className="admin-collection-cancel" onClick={close}>Cancel</button><button type="submit" className="admin-collection-save">Save</button></footer>
  </form>}</Modal>;
}
