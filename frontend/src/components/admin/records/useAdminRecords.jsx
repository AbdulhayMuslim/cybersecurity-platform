"use client";

import { useEffect, useState } from "react";
import RecordEditor from "./RecordEditor";
import DeleteDialog from "./DeleteDialog";
import { toast } from "sonner";
import { nextRecordStatus } from "./recordStatus";
import { clearStudentProfileIfMatches, saveProfileDetails } from "@/data/profileDetails";
import { clearLearningProgress } from "@/data/learningProgress";
import { setProfileAvatar } from "@/data/profileAvatar";
import { adminLessons, adminQuizzes } from "@/data/adminDashboard";

const recordId = (record) => record._recordId || String(record.id ?? record.email ?? record.title);
const catalogEvent = "admin-records-catalog-change";
const catalogKey = (kind) => `admin-records-${kind}-catalog-v2`;
function relatedRecords(kind) {
  try { return (JSON.parse(localStorage.getItem(catalogKey(kind))) || (kind === "content" ? adminLessons : adminQuizzes)).map((item) => ({ ...item, _recordId: recordId(item) })); }
  catch { return (kind === "content" ? adminLessons : adminQuizzes).map((item) => ({ ...item, _recordId: recordId(item) })); }
}
function renameCourseReferences(course, title) {
  for (const kind of ["content", "quizzes"]) {
    const records = relatedRecords(kind);
    if (!records.length) continue;
    localStorage.setItem(catalogKey(kind), JSON.stringify(records.map((item) => item.courseId === course.id || (!item.courseId && item.course === course.title) ? { ...item, course: title } : item)));
  }
  window.dispatchEvent(new Event(catalogEvent));
}
const normalizeLessonOrders = (items, course) => {
  const siblings = items.filter((item) => item.course === course).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const orders = new Map(siblings.map((item, index) => [recordId(item), index + 1]));
  return items.map((item) => orders.has(recordId(item)) ? { ...item, order: orders.get(recordId(item)) } : item);
};

export function useAdminRecords(kind, initial, fields, Editor = RecordEditor) {
  const storageKey = `admin-records-${kind}-catalog-v2`;
  const [records, setRecords] = useState(() => initial.map((item) => ({ ...item, _recordId: recordId(item) })));
  const [ready, setReady] = useState(false);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) window.setTimeout(() => setRecords(kind === "students" ? saved.map((item) => ({ ...item, status: item.status === "Inactive" ? "Suspended" : item.status })) : saved), 0);
    } catch { /* Retain bundled records if local storage is unavailable. */ }
    window.setTimeout(() => setReady(true), 0);
  }, [storageKey, kind]);
  useEffect(() => {
    const refresh = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(saved)) setRecords(saved);
      } catch { /* Keep the current catalog. */ }
    };
    window.addEventListener(catalogEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener(catalogEvent, refresh); window.removeEventListener("storage", refresh); };
  }, [storageKey]);
  useEffect(() => {
    if (ready) try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* Storage may be disabled. */ }
  }, [storageKey, ready, records]);
  const save = (record, values) => {
    if (record) {
      if (kind === "courses" && values.title !== record.title) renameCourseReferences(record, values.title);
      if (kind === "students" && record.id === "local-student") {
        saveProfileDetails(false, { name: values.name, email: values.email });
      }
      setRecords((items) => {
        const updated = items.map((item) => {
          if (recordId(item) !== recordId(record)) return item;
          const movedCourse = kind === "content" && values.course !== item.course;
          const order = movedCourse ? Math.max(0, ...items.filter((other) => other.course === values.course).map((other) => Number(other.order) || 0)) + 1 : item.order;
          return { ...item, ...values, ...(kind === "content" ? { order } : {}) };
        });
        return kind === "content" && values.course !== record.course ? normalizeLessonOrders(updated, record.course) : updated;
      });
      toast.success("Changes saved successfully.");
    } else {
      const defaults = Object.fromEntries(fields.map((field) => [field.name, field.type === "number" ? 0 : ""]));
      setRecords((items) => [{ ...defaults, ...values, _recordId: crypto.randomUUID(), ...(kind === "courses" ? { id: crypto.randomUUID(), lessons: 0, students: 0, completion: 0 } : {}), ...(kind === "content" ? { id: values.id || crypto.randomUUID(), order: Math.max(0, ...items.filter((item) => item.course === values.course).map((item) => Number(item.order) || 0)) + 1 } : {}), ...(kind === "students" ? { status: "Active", courses: 0, progress: 0, lastActive: "—", completedLessons: 0, averageScore: null } : {}) }, ...items]);
      toast.success("New record added.");
    }
    setEditor(null);
  };
  const confirmDelete = () => {
    const target = deleting;
    if (kind === "courses" && ["content", "quizzes"].some((relatedKind) => relatedRecords(relatedKind).some((item) => item.courseId === target.id || (!item.courseId && item.course === target.title)))) {
      setDeleting(null);
      toast.error("Move or delete this course's lessons and quizzes before deleting it.");
      return;
    }
    const index = records.findIndex((item) => recordId(item) === recordId(target));
    setRecords((items) => {
      const remaining = items.filter((item) => recordId(item) !== recordId(target));
      return kind === "content" ? normalizeLessonOrders(remaining, target.course) : remaining;
    });
    setDeleting(null);
    if (kind === "students") {
      try {
        if (clearStudentProfileIfMatches(target.email)) {
          clearLearningProgress();
          setProfileAvatar(null);
        }
      } catch { /* The local catalog deletion still succeeds if browser storage is unavailable. */ }
      toast.success("Student record deleted.");
      return;
    }
    let remaining = 5;
    let settled = false;
    const id = `delete-undo-${Date.now()}-${Math.random()}`;
    const undo = () => {
      if (settled) return;
      settled = true;
      clearInterval(interval);
      clearTimeout(timeout);
      toast.dismiss(id);
      setRecords((items) => { const next = [...items]; next.splice(Math.min(index, next.length), 0, target); return kind === "content" ? normalizeLessonOrders(next, target.course) : next; });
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
    replaceForLesson: (lesson, quizzes) => {
      if (kind !== "quizzes") return;
      setRecords((items) => [
        ...items.filter((quiz) => !((quiz.courseId === (lesson.previousCourseId || lesson.courseId) && (quiz.lessonId === lesson.id || quiz.lessonId === lesson.id.split("/").at(-1))) || (lesson.previousTitle && quiz.course === lesson.course && quiz.lesson === lesson.previousTitle))),
        ...quizzes.map((quiz) => ({ ...quiz, id: quiz.id || crypto.randomUUID(), _recordId: quiz._recordId || quiz.id || crypto.randomUUID(), courseId: lesson.courseId, course: lesson.course, lessonId: lesson.id.split("/").at(-1), lesson: lesson.title, questionsData: quiz.questions, questions: quiz.questions.length, attempts: quiz.attempts ?? 0, average: quiz.average ?? 0 })),
      ]);
    },
    reorder: (source, target) => {
      if (kind !== "content" || source.course !== target.course || recordId(source) === recordId(target)) return;
      setRecords((items) => {
        const siblings = items.filter((item) => item.course === source.course).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        const from = siblings.findIndex((item) => recordId(item) === recordId(source));
        const to = siblings.findIndex((item) => recordId(item) === recordId(target));
        if (from < 0 || to < 0) return items;
        const [moved] = siblings.splice(from, 1);
        siblings.splice(to, 0, moved);
        const orders = new Map(siblings.map((item, index) => [recordId(item), index + 1]));
        return items.map((item) => orders.has(recordId(item)) ? { ...item, order: orders.get(recordId(item)) } : item);
      });
    },
    toggleStatus: (record) => setRecords((items) => items.map((item) => recordId(item) === recordId(record) ? { ...item, status: nextRecordStatus[item.status] ?? item.status } : item)),
    create: () => setEditor({ record: null }),
    edit: (record) => setEditor({ record }),
    remove: (record) => setDeleting(record),
    dialogs: <>{editor && <Editor key={editingRecord ? recordId(editingRecord) : "new"} record={editingRecord} fields={fields} kind={kind} onClose={() => setEditor(null)} onSave={(values) => save(editingRecord, values)} />}{deleting && <DeleteDialog title={kind === "students" ? `Delete ${deleting.name}?` : undefined} description={kind === "students" ? "This permanently removes the local student record and any matching learner history stored on this device." : undefined} onClose={() => setDeleting(null)} onConfirm={confirmDelete} />}</>,
  };
}
