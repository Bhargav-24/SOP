import { CheckCircle2, X } from "lucide-react";

type ToastProps = {
  message: string | null;
  onDismiss: () => void;
};

export default function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;
  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <CheckCircle2 size={18} className="toast-icon" />
      <span>{message}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={16} />
      </button>
    </div>
  );
}
