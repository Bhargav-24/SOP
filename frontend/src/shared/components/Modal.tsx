import { useEffect } from "react";
import type { MouseEvent, ReactNode } from "react";
import { X } from "lucide-react";

type ModalProps = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
};

export default function Modal({
  title,
  subtitle,
  icon,
  onClose,
  children,
  maxWidth = 540,
}: ModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        style={{ maxWidth: `${maxWidth}px` }}
      >
        <button
          className="modal-close-btn"
          type="button"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>
        <div className="modal-head">
          {icon && <div className="modal-icon">{icon}</div>}
          <div>
            <h2 id="modal-heading">{title}</h2>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
        </div>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}
