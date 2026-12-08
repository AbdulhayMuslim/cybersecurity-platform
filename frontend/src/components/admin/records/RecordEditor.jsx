"use client";

import { useState } from "react";
import CustomSelect from "@/components/shared/CustomSelect";
import CourseImageField from "./CourseImageField";
import RecordModal from "./RecordModal";

const singular = { content: "lesson" };

// Only the fields vary by record type; the surrounding popup is RecordModal.
export default function RecordEditor({ record, fields, kind, onClose, onSave }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, record?.[field.name] ?? (field.type === "image" ? field.preview?.(record) : undefined) ?? field.options?.[0] ?? ""])));
  const [initialValues] = useState(values);
  const dirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const [processingImage, setProcessingImage] = useState(false);
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const title = `${record ? "Edit" : "New"} ${singular[kind] || kind.slice(0, -1)}`;

  return <RecordModal title={title} onClose={onClose} onSave={() => onSave(values)} dirty={dirty} saveDisabled={processingImage}>{(firstFieldRef) =>
    <div data-student-editor={kind === "students" ? "" : undefined} className="grid grid-cols-1 gap-4 sm:grid-cols-2">{fields.filter((field) => !["students", "admins"].includes(kind) || record || field.name !== "status").map((field, index) => field.type === "image" ?
      <CourseImageField key={field.name} field={field} value={values[field.name]} onChange={(value) => update(field.name, value)} onProcessingChange={setProcessingImage} /> : field.options ?
      <div key={field.name} className="block text-xs font-semibold text-foreground">
        <span>{field.label}</span>
        <CustomSelect portal subtleFocus ariaLabel={field.label} options={field.options} value={values[field.name]} onChange={(value) => update(field.name, value)} className="mt-2 [&_button]:font-normal" />
      </div> :
      <label key={field.name} className="block text-xs font-semibold text-foreground">
        <span>{field.label}</span>
        <input ref={index === 0 ? firstFieldRef : undefined} required={field.required !== false} type={field.type || "text"} min={field.type === "number" ? 0 : undefined} value={values[field.name] ?? ""} onChange={(event) => update(field.name, field.type === "number" ? Number(event.target.value) : event.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)]" />
      </label>
    )}{["students", "admins"].includes(kind) && !record && <><label className="block text-xs font-semibold text-foreground"><span>Password</span><input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={values.password ?? ""} onChange={(event) => update("password", event.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-brand-primary/70" /></label><label className="block text-xs font-semibold text-foreground"><span>Confirm password</span><input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={values.confirmPassword ?? ""} onChange={(event) => update("confirmPassword", event.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-brand-primary/70" /></label>{values.confirmPassword && values.password !== values.confirmPassword && <p role="alert" className="text-xs text-red-600 sm:col-span-2">Passwords do not match.</p>}</>}</div>
  }</RecordModal>;
}
