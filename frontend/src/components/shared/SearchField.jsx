import { Search } from "lucide-react";

export default function SearchField({ placeholder = "Search...", value, onChange }) {
  return <label className="relative block w-full sm:max-w-xs"><span className="sr-only">{placeholder}</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={17} /><input type="search" value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} className="min-h-11 w-full rounded-xl border border-border bg-background py-2 pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-brand-primary/70 focus:shadow-[0_0_0_1px_rgb(243_128_34_/.12)]" /></label>;
}
