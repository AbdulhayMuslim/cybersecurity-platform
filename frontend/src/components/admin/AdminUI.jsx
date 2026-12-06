import Link from "next/link";
import { Search } from "lucide-react";

export function AdminPageHeader({ title, action }) {
  return (
    <header>
      <h1 className="sr-only">{title}</h1>
      <nav aria-label="Breadcrumb" className="dashboard-breadcrumb flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
        <Link href="/admin" className="transition-colors hover:text-brand-primary">Overview</Link><span aria-hidden="true">/</span><span className="text-foreground">{title}</span>
      </nav>
      {action ? <div className="admin-page-action mt-4 flex justify-end">{action}</div> : null}
    </header>
  );
}

export function AdminSearch({ placeholder = "Search...", value, onChange }) {
  return <label className="relative block w-full sm:max-w-xs"><span className="sr-only">{placeholder}</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={17} /><input type="search" value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} className="min-h-11 w-full rounded-xl border border-border bg-background py-2 pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)]" /></label>;
}

export function AdminToolbar({ children, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{children}</div>
      {action}
    </div>
  );
}

export function StatusBadge({ children }) {
  const colors = children === "Published" || children === "Active"
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    : "bg-foreground/10 text-muted";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors}`}>{children}</span>;
}

export function AdminTable({ columns, rows, renderRow, empty = "No records found.", columnWidths, centerLastColumn = false }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
      <table className={`w-full min-w-[46rem] border-collapse text-left text-sm ${columnWidths ? "table-fixed" : ""}`}>
        {columnWidths && <colgroup>{columnWidths.map((width, index) => <col key={index} style={{ width }} />)}</colgroup>}
        <thead className="border-b border-border bg-background/60 text-xs text-muted"><tr>{columns.map((column, index) => <th key={column} className="px-5 py-3.5 font-semibold">{centerLastColumn && index === columns.length - 1 ? <span className="ml-auto block w-[4.75rem] text-left">{column}</span> : column}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{rows.length ? rows.map(renderRow) : <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-muted">{empty}</td></tr>}</tbody>
      </table>
    </div>
  );
}

export function PrimaryButton({ children, icon: Icon, className = "", ...props }) {
  return <button type="button" className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-bold text-white shadow-[0_8px_22px_rgb(243_128_34_/.2)] transition hover:bg-brand-primary-hover ${className}`} {...props}>{Icon && <Icon size={17} />}{children}</button>;
}
