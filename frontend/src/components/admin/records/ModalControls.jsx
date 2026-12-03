import { X } from "lucide-react";
import "./ModalControls.css";

export function ModalCloseButton({ onClick, label = "Close" }) {
  return <button type="button" className="admin-modal-close" aria-label={label} onClick={onClick}><X size={17} /></button>;
}

export function ModalButton({ children, variant = "secondary", ...props }) {
  return <button type="button" className={`admin-modal-button admin-modal-button-${variant}`} {...props}>{children}</button>;
}
