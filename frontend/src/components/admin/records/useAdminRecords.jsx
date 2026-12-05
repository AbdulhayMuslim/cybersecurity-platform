"use client";

import { useEffect, useState } from "react";
import RecordEditor from "./RecordEditor";
import DeleteDialog from "./DeleteDialog";
import { toast } from "sonner";
import { nextRecordStatus } from "./recordStatus";

const recordId = (record) => record._recordId || String(record.id ?? record.email ?? record.title);

export function useAdminRecords(kind, initial, fields) {
  const storageKey = `admin-records-${kind}-catalog-v2`;
  const [records, setRecords] = useState(() => initial.map((item) => ({ ...item, _recordId: recordId(item) })));
  const [ready, setReady] = useState(false);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) window.setTimeout(() => setRecords(saved), 0);
    } catch { /* Retain bundled records if local storage is unavailable. */ }
    window.setTimeout(() => setReady(true), 0);
  }, [storageKey]);
  useEffect(() => {
    if (ready) try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* Storage may be disabled. */ }
  }, [storageKey, ready, records]);
  const save = (record, values) => {
    if (record) {
      setRecords((items) => items.map((item) => recordId(item) === recordId(record) ? { ...item, ...values } : item));
      toast.success("Changes saved successfully.");
    } else {
      const defaults = Object.fromEntries(fields.map((field) => [field.name, field.type === "number" ? 0 : ""]));
      setRecords((items) => [{ ...defaults, ...values, _recordId: crypto.randomUUID(), ...(kind === "courses" ? { id: crypto.randomUUID(), lessons: 0, students: 0, completion: 0 } : {}), ...(kind === "quizzes" ? { attempts: 0, average: 0 } : {}), ...(kind === "students" ? { courses: 0, progress: 0, lastActive: "—" } : {}), ...(kind === "achievements" ? { unlocked: 0 } : {}) }, ...items]);
      toast.success("New record added.");
    }
    setEditor(null);
  };
  const confirmDelete = () => {
    const target = deleting;
    const index = records.findIndex((item) => recordId(item) === recordId(target));
    setRecords((items) => items.filter((item) => recordId(item) !== recordId(target)));
    setDeleting(null);
    let remaining = 5;
    let settled = false;
    const id = `delete-undo-${Date.now()}-${Math.random()}`;
    const undo = () => {
      if (settled) return;
      settled = true;
      clearInterval(interval);
      clearTimeout(timeout);
      toast.dismiss(id);
      setRecords((items) => { const next = [...items]; next.splice(Math.min(index, next.length), 0, target); return next; });
      toast.success("Deletion undone.");
    };
    const render = () => toast.success("Record deleted.", { id, duration: Infinity, description: `Undo available for ${remaining}s.`, action: { label: "Undo", onClick: undo } });
    render();
    const interval = window.setInterval(() => { remaining -= 1; if (remaining > 0) render(); }, 1000);
    const timeout = window.setTimeout(() => { settled = true; clearInterval(interval); toast.dismiss(id); }, 5000);
  };
  const editingRecord = editor?.record ?? null;
  return {
    records,
    toggleStatus: (record) => setRecords((items) => items.map((item) => recordId(item) === recordId(record) ? { ...item, status: nextRecordStatus[item.status] ?? item.status } : item)),
    create: () => setEditor({ record: null }),
    edit: (record) => setEditor({ record }),
    remove: (record) => setDeleting(record),
    dialogs: <>{editor && <RecordEditor key={editingRecord ? recordId(editingRecord) : "new"} record={editingRecord} fields={fields} kind={kind} onClose={() => setEditor(null)} onSave={(values) => save(editingRecord, values)} />}{deleting && <DeleteDialog onClose={() => setDeleting(null)} onConfirm={confirmDelete} />}</>,
  };
}
