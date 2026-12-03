import "./RecordStatusBadge.css";
import { nextRecordStatus } from "./recordStatus";

export default function RecordStatusBadge({ status, onToggle, label }) {
  const next = nextRecordStatus[status];
  return <button type="button" aria-label={`${label}: ${status}. Click to change to ${next}.`} onClick={(event) => { event.stopPropagation(); onToggle(); }} className={`admin-record-status ${status === "Draft" || status === "Inactive" ? "admin-record-status-idle" : "admin-record-status-live"}`}>{status}</button>;
}
