"use client";

import AppButton from "@/components/shared/AppButton";

import { useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Modal from "@/components/shared/Modal";
import UnsavedChangesDialog from "@/components/shared/UnsavedChangesDialog";


const modalStyles = [
  `[--admin-brand:var(--brand-primary)]`,
  `[--admin-page:#edf1f6]`,
  `[--admin-card:#ffffff]`,
  `[--admin-heading:#172033]`,
  `[--admin-muted:#68738a]`,
  `[--admin-border:#e4e8f0]`,
  `[--admin-control-soft:#f3f5f9]`,
  `[--editor-input:#f3f6fa]`,
  `[--editor-field-border:#cfd8e5]`,
  `[color:var(--admin-heading)]`,
  `[background:var(--admin-page)]`,
  `[border-color:var(--admin-border)]`,
  `dark:[--admin-page:#0a1019]`,
  `dark:[--admin-card:#1d2a3a]`,
  `dark:[--admin-heading:#f7f9fd]`,
  `dark:[--admin-muted:#b4bfd1]`,
  `dark:[--admin-border:#39465b]`,
  `dark:[--admin-control-soft:#223044]`,
  `dark:[--editor-input:#111a27]`,
  `dark:[--editor-field-border:#45546c]`,
  `[&_:is(header,_footer)]:[background:var(--admin-card)]`,
  `[&_:is(header,_footer)]:[border-color:var(--admin-border)]`,
  `[&_[data-record-modal-content]]:[scrollbar-color:var(--admin-brand)_var(--admin-control-soft)]`,
  `[&_[data-record-modal-content]_>_div_>_section]:[background:var(--admin-card)]`,
  `[&_[data-record-modal-content]_>_div_>_section]:[border-color:var(--admin-border)]`,
  `[&_:is(label,_h2,_h3,_h4)]:[color:var(--admin-heading)]`,
  `[&_:is(input,_textarea,_[role="combobox"])]:[color:var(--admin-heading)]`,
  `[&_:is(input,_textarea,_[role="combobox"])]:[background:var(--editor-input)]`,
  `[&_[data-student-editor]_:is(input,_button[aria-haspopup="listbox"])]:[background:#faf9f6]!`,
  `dark:[&_[data-student-editor]_:is(input,_button[aria-haspopup="listbox"])]:[background:var(--editor-input)]!`,
  `[&_:is(input,_textarea,_[role="combobox"])]:[border-color:var(--editor-field-border)]`,
  `[&_:is(input,_textarea):focus]:[border-color:var(--admin-brand)]`,
  `[&_button[aria-haspopup="listbox"]]:[color:var(--admin-heading)]`,
  `[&_button[aria-haspopup="listbox"]]:[background:var(--editor-input)]`,
  `[&_button[aria-haspopup="listbox"]]:[border-color:var(--editor-field-border)]`,
  `[&_button[aria-haspopup="listbox"]:hover]:[border-color:var(--admin-brand)]`,
  `[&_footer_button:first-child]:[color:var(--admin-muted)]`,
  `[&_footer_button:first-child]:[background:var(--admin-card)]`,
  `[&_footer_button:first-child]:[border-color:var(--admin-border)]`,
  `[&_header_button[aria-label="Close"]]:[color:var(--admin-muted)]`,
  `[&_header_button[aria-label="Close"]]:[background:var(--admin-card)]`,
  `[&_header_button[aria-label="Close"]]:[border-color:var(--admin-border)]`,
  `[&_footer_button:first-child:hover]:[color:var(--admin-brand)]`,
  `[&_footer_button:first-child:hover]:[border-color:var(--admin-brand)]`,
  `[&_header_button[aria-label="Close"]:hover]:[color:var(--admin-brand)]`,
  `[&_header_button[aria-label="Close"]:hover]:[border-color:var(--admin-brand)]`,
  `[&_[data-lesson-step-index]]:[background:var(--admin-control-soft)]`,
  `[&_[data-lesson-step-index]]:[border-color:var(--admin-border)]`,
  `[&_[data-lesson-step-index]_>_div:first-child_button:not([aria-label^="Remove"])]:[color:var(--admin-muted)]`,
  `[&_[data-lesson-step-index]_>_div:first-child_button:not([aria-label^="Remove"])]:[border-color:var(--admin-border)]`,
  `[&_[data-lesson-step-index]_>_div:first-child_button:not([aria-label^="Remove"]):hover]:[color:var(--admin-brand)]`,
  `[&_[data-lesson-step-index]_>_div:first-child_button:not([aria-label^="Remove"]):hover]:[border-color:var(--admin-brand)]`,
  `[&_.cms-add-step]:[color:var(--admin-brand)]`,
  `[&_.cms-add-step]:[background:var(--editor-input)]`,
  `[&_.cms-add-step]:[border-color:var(--admin-border)]`,
  `[&_.cms-add-step:hover]:[border-color:var(--admin-brand)]`,
  `[&_button:has(>_svg_+_strong)]:[background:var(--editor-input)]`,
  `[&_button:has(>_svg_+_strong)]:[border-color:var(--editor-field-border)]`,
  `[&_button:has(>_svg_+_strong)_strong]:[color:var(--admin-heading)]`,
  `[&_[data-lesson-step-index]_>_label_input]:[background:#ffffff]!`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor]:[background:#ffffff]!`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor_>_div:first-child]:[background:#ffffff]!`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor_.cms-opportunity-prose]:[background:#ffffff]!`,
  `dark:[&_[data-lesson-step-index]_>_label_input]:[background:var(--editor-input)]!`,
  `dark:[&_[data-lesson-step-index]_.gv-rich-text-editor]:[background:var(--editor-input)]!`,
  `dark:[&_[data-lesson-step-index]_.gv-rich-text-editor_>_div:first-child]:[background:var(--editor-input)]!`,
  `dark:[&_[data-lesson-step-index]_.gv-rich-text-editor_.cms-opportunity-prose]:[background:var(--editor-input)]!`,
  `[&_[data-lesson-details]_:is(input,_button[aria-haspopup="listbox"])]:[background:#ffffff]!`,
  `[&_[data-lesson-questions]_:is(input,_textarea,_button[aria-haspopup="listbox"])]:[background:#ffffff]!`,
  `dark:[&_[data-lesson-details]_:is(input,_button[aria-haspopup="listbox"])]:[background:var(--editor-input)]!`,
  `dark:[&_[data-lesson-questions]_:is(input,_textarea,_button[aria-haspopup="listbox"])]:[background:var(--editor-input)]!`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor_>_div:last-child]:[border-radius:0_0_calc(.75rem_-_1px)_calc(.75rem_-_1px)]`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor_.cms-opportunity-prose]:[border-radius:0_0_calc(.75rem_-_1px)_calc(.75rem_-_1px)]`,
  `[&_[data-lesson-step-index]_.gv-rich-text-editor_>_div:last-child]:[overflow:hidden]`,
].join(" ");

// The CMS collection-modal shell: every record form shares this frame.
export default function RecordModal({ title, headerActions, scrollKey, onClose, onSave, dirty = false, saveDisabled = false, wide = false, children }) {
  const firstFieldRef = useRef(null);
  const formRef = useRef(null);
  const contentRef = useRef(null);
  const scrollPositions = useRef(new Map());
  const [warningOpen, setWarningOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  useLayoutEffect(() => {
    if (scrollKey == null || !contentRef.current) return;
    const content = contentRef.current;
    const positions = scrollPositions.current;
    content.scrollTop = positions.get(scrollKey) ?? 0;
    return () => { positions.set(scrollKey, content.scrollTop); };
  }, [scrollKey]);
  return <Modal onClose={onClose} onBeforeClose={() => { if (!dirty) return true; setWarningOpen(true); return false; }} initialRef={firstFieldRef} titleId="admin-record-modal-title" panelClassName={`${modalStyles} flex !max-h-[calc(100svh-1rem)] flex-col overflow-hidden !p-0 sm:!max-h-[calc(100svh-2rem)] ${wide ? "!max-w-5xl" : ""}`}>{(close, closeWithTransition) => <><form ref={formRef} className="flex min-h-0 min-w-0 flex-1 flex-col" aria-busy={saving} onSubmit={async (event) => { event.preventDefault(); if (saving) return; setSaving(true); try { if (await onSave() !== false) closeWithTransition(); } finally { setSaving(false); } }}>
    <header className={`flex shrink-0 gap-2 border-b border-border px-3 py-2 sm:min-h-12 sm:items-center sm:justify-between sm:px-6 ${headerActions ? "flex-col sm:flex-row" : "items-center justify-between"}`}><div className="flex min-w-0 items-center justify-between gap-2"><h2 id="admin-record-modal-title" className="min-w-0 truncate text-base font-semibold sm:text-lg">{title}</h2>{headerActions && <AppButton type="button" className="grid size-8 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary sm:hidden" onClick={close} aria-label="Close"><X size={17} /></AppButton>}</div><div className={`flex min-w-0 items-center gap-2 ${headerActions ? "w-full sm:w-auto" : ""}`}>{headerActions}<AppButton type="button" className={`grid size-8 shrink-0 place-items-center rounded-xl border border-border text-muted hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary ${headerActions ? "hidden sm:grid" : ""}`} onClick={close} aria-label="Close"><X size={17} /></AppButton></div></header>
    <div ref={contentRef} data-record-modal-content className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 [scrollbar-color:var(--brand-primary)_rgb(243_128_34_/.1)] [scrollbar-width:thin] sm:p-6">{children(firstFieldRef)}</div>
    <footer className="flex min-h-12 shrink-0 items-center justify-end gap-2 border-t border-border px-3 py-2 sm:px-6"><AppButton type="button" className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-muted hover:border-brand-primary hover:text-brand-primary" onClick={close}>Cancel</AppButton><AppButton type="submit" className="inline-flex h-8 items-center justify-center rounded-lg bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-50" disabled={saveDisabled || saving}>{saving ? "Saving..." : "Save"}</AppButton></footer>
  </form><UnsavedChangesDialog open={warningOpen} stay={() => setWarningOpen(false)} leave={closeWithTransition} save={() => formRef.current?.requestSubmit()} saveAfterClose saveDisabled={saveDisabled} /></>}</Modal>;
}
