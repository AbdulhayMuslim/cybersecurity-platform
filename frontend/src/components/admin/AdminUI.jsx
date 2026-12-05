import Link from "next/link";
import { Search } from "lucide-react";

export function AdminPageHeader({ eyebrow, title, description, action, icon: Icon }) {
  return (
    <header>
      <nav aria-label="Breadcrumb" className="dashboard-breadcrumb flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
        <Link href="/admin" className="transition-colors hover:text-brand-primary">Overview</Link><span aria-hidden="true">/</span><span className="text-foreground">{title}</span>
      </nav>
      <div className="mt-4"><h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>{description && <p className="mt-1.5 text-sm text-muted">{description}</p>}</div>
      {action ? <div className="admin-page-action mt-4 flex justify-end sm:mt-0">{action}</div> : null}
    </header>
  );
}

export function AdminSearch({ placeholder = "Search...", value, onChange }) {
  return <label className="relative block w-full sm:max-w-xs"><span className="sr-only">{placeholder}</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={17} /><input type="search" value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} className="min-h-11 w-full rounded-xl border border-border bg-background py-2 pl-10 pr-3 text-sm outline-none placeholder:text-muted focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" /></label>;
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

export function AdminTable({ columns, rows, renderRow, empty = "No records found." }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-[0_10px_30px_rgb(20_20_20_/.04)]">
      <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
        <thead className="border-b border-border bg-background/60 text-xs text-muted"><tr>{columns.map((column) => <th key={column} className="px-5 py-3.5 font-semibold">{column}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{rows.length ? rows.map(renderRow) : <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-muted">{empty}</td></tr>}</tbody>
      </table>
    </div>
  );
}

export function PrimaryButton({ children, icon: Icon, className = "", ...props }) {
  return <button type="button" className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-bold text-white shadow-[0_8px_22px_rgb(243_128_34_/.2)] transition hover:bg-brand-primary-hover ${className}`} {...props}>{Icon && <Icon size={17} />}{children}</button>;
}
