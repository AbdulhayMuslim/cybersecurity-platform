import { X } from "lucide-react";

export function ModalCloseButton({ onClick, label = "Close" }) {
  return <button type="button" className="absolute start-0 top-0 grid size-9 place-items-center rounded-lg border border-border text-muted transition duration-200 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary" aria-label={label} onClick={onClick}><X size={17} /></button>;
}

export function ModalButton({ children, variant = "secondary", className = "", ...props }) {
  const colors = { secondary: "border border-border bg-background text-foreground hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary", danger: "border border-red-600 bg-red-600 text-white hover:bg-red-700", primary: "bg-brand-primary text-white hover:brightness-95" };
  return <button type="button" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${colors[variant] || colors.secondary} ${className}`} {...props}>{children}</button>;
}
