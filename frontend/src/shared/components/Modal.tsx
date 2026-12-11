import type { MouseEvent, ReactNode } from "react";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export default function Modal({ title, onClose, children }: ModalProps) {
  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    // Ignore clicks inside the dialog; only the surrounding backdrop dismisses it.
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button className="modal-close" onClick={onClose} aria-label="Close dialog">
          ×
        </button>
        <div className="modal-symbol">✳</div>
        <h2 id="modal-title">{title}</h2>
        {children}
      </section>
    </div>
  );
}
