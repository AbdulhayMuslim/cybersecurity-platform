import AppButton from "@/components/shared/AppButton";
import { nextRecordStatus } from "./recordStatus";

export default function RecordStatusBadge({ status, onToggle, label, large = false }) {
  const next = nextRecordStatus[status];
  return <AppButton type="button" aria-label={`${label}: ${status}. Click to change to ${next}.`} onClick={(event) => { event.stopPropagation(); onToggle(); }} className={`inline-block rounded-full font-semibold leading-5 transition-colors duration-200 focus-visible:border-brand-primary ${large ? "px-2.5 py-1 text-xs" : "px-2.5 py-1 text-[.65rem]"} ${status === "Draft" || status === "Inactive" || status === "Suspended" ? "bg-brand-primary/10 text-amber-700 hover:bg-brand-primary/20 dark:text-orange-300" : "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"}`}>{status === "Inactive" ? "Suspended" : status}</AppButton>;
}
