import { useState } from "react";
import { BellRing, X } from "lucide-react";

export default function ResponseReminderBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside className="reminder-popup" role="note" aria-label="36-hour advisory reminder">
      <div className="reminder-popup-icon">
        <BellRing size={18} />
      </div>
      <div className="reminder-popup-body">
        <strong>Advisory Reminder: 36-Hour Response Window</strong>
        <p>
          Your case has been accepted. When a committee member asks for information or a
          reply is needed, you are encouraged to respond within{" "}
          <strong>36 hours</strong> to keep support moving smoothly. This reminder is
          advisory only — your case will never be automatically closed or marked
          abandoned.
        </p>
      </div>
      <button
        type="button"
        className="reminder-dismiss-btn"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss reminder"
      >
        <X size={16} />
      </button>
    </aside>
  );
}
