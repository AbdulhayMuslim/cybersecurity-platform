import { toast } from "sonner";

export const undoWindowMs = 5000;

export function showUndoDeleteToast(message, onUndo) {
  const id = `delete-undo-${crypto.randomUUID()}`;
  let remaining = 5;
  const render = () => toast.success(message, {
    id,
    duration: Infinity,
    description: `Undo available for ${remaining}s.`,
    action: { label: `Undo (${remaining}s)`, onClick: onUndo },
  });
  render();
  const interval = window.setInterval(() => {
    remaining -= 1;
    if (remaining > 0) render();
    else window.clearInterval(interval);
  }, 1000);
  return { id, dismiss: () => { window.clearInterval(interval); toast.dismiss(id); } };
}
