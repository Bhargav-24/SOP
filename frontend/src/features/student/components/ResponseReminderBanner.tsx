import { useState } from "react";
import { X } from "lucide-react";

export default function ResponseReminderBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside className="reminder-note" role="note" aria-label="36-hour advisory reminder">
      <span aria-hidden="true">◷</span>
      <span className="reminder-note-body">
        <strong>A gentle reminder:</strong> Responding within <strong>36 hours</strong>{" "}
        helps keep your case moving. This is only a reminder; your case won&apos;t close
        automatically.
      </span>
      <button
        type="button"
        className="reminder-dismiss-btn"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss reminder"
      >
        <X size={14} />
      </button>
    </aside>
  );
}
