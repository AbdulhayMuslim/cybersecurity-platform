"use client";

import { useState } from "react";
import CustomSelect from "@/components/shared/CustomSelect";
import RecordModal from "./RecordModal";
import "./RecordEditor.css";

const singular = { content: "lesson", quizzes: "quiz" };

// Only the fields vary by record type; the surrounding popup is RecordModal.
export default function RecordEditor({ record, fields, kind, onClose, onSave }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, record?.[field.name] ?? field.options?.[0] ?? ""])));
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const title = `${record ? "Edit" : "New"} ${singular[kind] || kind.slice(0, -1)}`;

  return <RecordModal title={title} onClose={onClose} onSave={() => onSave(values)}>{(firstFieldRef) =>
    <div className="admin-editor-fields">{fields.map((field, index) => field.options ?
      <div key={field.name} className="admin-editor-field">
        <span>{field.label}</span>
        <CustomSelect portal ariaLabel={field.label} options={field.options} value={values[field.name]} onChange={(value) => update(field.name, value)} className="admin-editor-select" />
      </div> :
      <label key={field.name} className="admin-editor-field">
        <span>{field.label}</span>
        <input ref={index === 0 ? firstFieldRef : undefined} required={field.required !== false} type={field.type || "text"} min={field.type === "number" ? 0 : undefined} value={values[field.name] ?? ""} onChange={(event) => update(field.name, field.type === "number" ? Number(event.target.value) : event.target.value)} className="admin-editor-input" />
      </label>
    )}</div>
  }</RecordModal>;
}
