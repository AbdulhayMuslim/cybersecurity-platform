import AppButton from "@/components/shared/AppButton";
import { X } from "lucide-react";

export function ModalCloseButton({ onClick, label = "Close" }) {
  return <AppButton type="button" className="absolute start-0 top-0 grid size-9 place-items-center rounded-lg border border-border text-muted transition duration-200 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary" aria-label={label} onClick={onClick}><X size={17} /></AppButton>;
}

export function ModalButton({ children, variant = "secondary", className = "", ...props }) {
  return <AppButton type="button" variant={variant === "primary" ? "modalPrimary" : variant} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${className}`} {...props}>{children}</AppButton>;
}
