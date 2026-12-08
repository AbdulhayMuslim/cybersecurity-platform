"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import RecordEditor from "./RecordEditor";
import DeleteDialog from "@/components/shared/DeleteDialog";
import { toast } from "sonner";
import { nextRecordStatus } from "./recordStatus";
import { recordsApi } from "@/services/api";

const recordId = (record) => record._recordId || String(record.id ?? record.email ?? record.title);
const catalogEvent = "admin-records-catalog-change";

export function useAdminRecords(kind, fields, Editor = RecordEditor) {
  const [records, setRecords] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const requestId = useRef(0);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const refresh = useCallback(() => {
    const current = ++requestId.current;
    return recordsApi.list(kind).then(({ records: next }) => {
      if (current === requestId.current) { setRecords(next); setLoaded(true); }
    }).catch((error) => { if (current === requestId.current && error.status !== 401 && error.status !== 403) toast.error(error.message); });
  }, [kind]);
  useEffect(() => {
    refresh();
    window.addEventListener(catalogEvent, refresh);
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 4000);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener(catalogEvent, refresh); window.removeEventListener("focus", refresh); window.clearInterval(timer); };
  }, [refresh]);
  const announce = () => window.dispatchEvent(new Event(catalogEvent));
  const save = async (record, values) => {
    try {
      const payload = { ...values, courseId: values.courseId || fields.find((field) => field.name === "course")?.courses?.find((course) => course.title === values.course)?.id };
      const result = record ? await recordsApi.update(kind, recordId(record), payload) : await recordsApi.create(kind, payload);
      setEditor(null);
      await refresh(); announce();
      toast.success(record ? "Changes saved successfully." : "New record added.");
      return result.record;
    } catch (error) { toast.error(error.message); return false; }
  };
  const confirmDelete = async () => {
    try {
      await recordsApi.remove(kind, recordId(deleting));
      setDeleting(null); await refresh(); announce(); toast.success("Record deleted.");
    } catch (error) { setDeleting(null); toast.error(error.message); }
  };
  const replaceForLesson = async (lesson, quizzes) => {
    if (kind !== "quizzes") return;
    try { await recordsApi.quizzes(lesson._recordId, quizzes); await refresh(); announce(); }
    catch (error) { toast.error(error.message); }
  };
  const reorder = async (source, target) => {
    if (kind !== "content" || source.course !== target.course || recordId(source) === recordId(target)) return;
    const siblings = records.filter((item) => item.course === source.course).sort((a, b) => a.order - b.order);
    const from = siblings.findIndex((item) => recordId(item) === recordId(source));
    const to = siblings.findIndex((item) => recordId(item) === recordId(target));
    const [moved] = siblings.splice(from, 1); siblings.splice(to, 0, moved);
    try { for (const [index, item] of siblings.entries()) await recordsApi.update(kind, recordId(item), { order: index + 1 }); await refresh(); announce(); }
    catch (error) { toast.error(error.message); }
  };
  const toggleStatus = async (record) => {
    try { await recordsApi.update(kind, recordId(record), { status: nextRecordStatus[record.status] ?? record.status }); await refresh(); announce(); }
    catch (error) { toast.error(error.message); }
  };
  const editingRecord = editor?.record ?? null;
  return {
    records, loaded, replaceForLesson, reorder, toggleStatus,
    create: () => setEditor({ record: null }),
    edit: (record) => setEditor({ record }),
    remove: (record) => setDeleting(record),
    dialogs: <>{editor && <Editor key={editingRecord ? recordId(editingRecord) : "new"} record={editingRecord} fields={fields} kind={kind} onClose={() => setEditor(null)} onSave={(values) => save(editingRecord, values)} />}{deleting && <DeleteDialog title={kind === "students" || kind === "admins" ? `Delete ${deleting.name}?` : undefined} description={kind === "students" ? "This permanently removes the student account and learning history." : kind === "admins" ? "This permanently removes the admin account." : undefined} onClose={() => setDeleting(null)} onConfirm={confirmDelete} />}</>,
  };
}
