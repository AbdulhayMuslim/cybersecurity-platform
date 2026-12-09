import { ImageIcon } from "lucide-react";

export default function RecordImageFallback({ size = 32, className = "" }) {
  return <span className={`grid size-full place-items-center text-muted ${className}`} aria-hidden="true"><ImageIcon size={size} /></span>;
}
