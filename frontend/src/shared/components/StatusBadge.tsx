import type { CaseStatus } from "../../types/support";

export function StatusBadge({ status }: { status: CaseStatus }) {
  if (status === "Awaiting Acceptance") {
    return (
      <span className="status-pill status-waiting">
        <i />
        Awaiting acceptance
      </span>
    );
  }
  if (status === "In Progress") {
    return (
      <span className="status-pill status-progress">
        <i />
        In progress
      </span>
    );
  }
  return (
    <span className="status-pill status-resolved">
      <i />
      Resolved
    </span>
  );
}

export function EmergencyBadge({ emergency }: { emergency: boolean }) {
  if (emergency) {
    return <span className="status-pill status-urgent">Emergency</span>;
  }
  return <span className="status-pill status-normal">Standard</span>;
}

export function NewMessageBadge() {
  return <span className="status-pill status-new-msg">New message</span>;
}
