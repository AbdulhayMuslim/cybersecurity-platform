"use client";

import { Pencil, Trash2 } from "lucide-react";
import "./RecordActions.css";

export default function RecordActions({ record, label, onEdit, onDelete }) {
  return <div className="admin-record-actions">
    <button type="button" className="admin-record-action admin-record-action-edit" onClick={() => onEdit(record)} aria-label={`Edit ${label}`}><Pencil size={16} /></button>
    <button type="button" className="admin-record-action admin-record-action-delete" onClick={() => onDelete(record)} aria-label={`Delete ${label}`}><Trash2 size={16} /></button>
  </div>;
}
