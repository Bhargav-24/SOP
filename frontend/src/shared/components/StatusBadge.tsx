import { AlertTriangle, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { CaseStatus } from "../../types/support";

export function StatusBadge({ status }: { status: CaseStatus }) {
  if (status === "Awaiting Acceptance") {
    return (
      <span className="badge badge-waiting">
        <Clock size={13} />
        Awaiting Acceptance
      </span>
    );
  }
  if (status === "In Progress") {
    return (
      <span className="badge badge-progress">
        <Sparkles size={13} />
        In Progress
      </span>
    );
  }
  return (
    <span className="badge badge-resolved">
      <CheckCircle2 size={13} />
      Resolved
    </span>
  );
}

export function EmergencyBadge({ emergency }: { emergency: boolean }) {
  if (emergency) {
    return (
      <span className="badge badge-emergency">
        <AlertTriangle size={13} />
        Emergency: Yes
      </span>
    );
  }
  return <span className="badge badge-normal">Emergency: No</span>;
}

export function NewMessageBadge() {
  return <span className="badge badge-new-msg">New message</span>;
}
