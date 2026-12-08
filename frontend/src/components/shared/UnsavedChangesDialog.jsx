"use client";

import AppButton from "@/components/shared/AppButton";

import { useRef, useState } from "react";
import { AlertTriangle, RotateCcw, Save } from "lucide-react";
import Modal from "@/components/shared/Modal";

export default function UnsavedChangesDialog({ open, stay, leave, save, saving = false, saveDisabled = false, saveAfterClose = false }) {
  return open ? <UnsavedChangesDialogContent stay={stay} leave={leave} save={save} saving={saving} saveDisabled={saveDisabled} saveAfterClose={saveAfterClose} /> : null;
}

function UnsavedChangesDialogContent({ stay, leave, save, saving, saveDisabled, saveAfterClose }) {
  const stayButton = useRef(null);
  const [saveError, setSaveError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return <Modal onClose={stay} initialRef={stayButton} alert titleId="unsaved-changes-title" descriptionId="unsaved-changes-description" panelClassName="!max-w-[36rem] !p-0">
    {(close, closeWithTransition) => {
      const handleSave = async () => {
        if (saveAfterClose) { closeWithTransition(() => window.requestAnimationFrame(save)); return; }
        setSaveError("");
        setSubmitting(true);
        try {
          const result = await save();
          if (result === true) closeWithTransition(leave);
          else setSaveError(typeof result === "string" ? result : "Changes could not be saved.");
        } catch (error) { setSaveError(error.message || "Changes could not be saved."); }
        finally { setSubmitting(false); }
      };
      const busy = saving || submitting;
      return <div className="grid justify-items-center px-6 py-8 text-center sm:px-9 sm:py-9">
        <span className="grid size-16 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary"><AlertTriangle size={28} /></span>
        <h2 id="unsaved-changes-title" className="mb-2 mt-5 text-xl font-bold sm:text-2xl">Leave without saving?</h2>
        <p id="unsaved-changes-description" className="m-0 text-sm leading-relaxed text-muted sm:text-base">Your changes have not been saved yet.</p>
        {saveError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
        <div className="mt-7 grid w-full gap-3 sm:grid-cols-3">
          <AppButton ref={stayButton} type="button" variant="outline" disabled={busy} onClick={close} className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold focus-visible:border-brand-primary disabled:opacity-50">Stay</AppButton>
          <AppButton type="button" variant="softDanger" disabled={busy} onClick={() => closeWithTransition(leave)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold focus-visible:border-red-600 disabled:opacity-50"><RotateCcw size={17} />Discard</AppButton>
          <AppButton type="button" variant="primary" disabled={busy || saveDisabled} onClick={handleSave} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"><Save size={17} />{busy ? "Saving…" : "Save"}</AppButton>
        </div>
      </div>;
    }}
  </Modal>;
}
