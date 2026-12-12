import { Calendar, Lock, MessageSquare, UserCheck, XCircle } from "lucide-react";
import type { SupportCase } from "../../../types/support";
import {
  EmergencyBadge,
  NewMessageBadge,
  StatusBadge,
} from "../../../shared/components/StatusBadge";
import { formatDateTime } from "../../../utils/formatters";

type CaseCardProps = {
  supportCase: SupportCase;
  onViewDetails: (caseId: string) => void;
  onCloseCase: (supportCase: SupportCase) => void;
};

export default function CaseCard({
  supportCase,
  onViewDetails,
  onCloseCase,
}: CaseCardProps) {
  const isInProgress = supportCase.status === "In Progress";
  const isWaiting = supportCase.status === "Awaiting Acceptance";

  return (
    <article className="surface-card case-card">
      <div className="case-card-top">
        <div className="case-id-group">
          <span className="case-num-label">Case {supportCase.caseNumber}</span>
          <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>
          {supportCase.unreadForStudent && <NewMessageBadge />}
        </div>
        <div className="case-status-group">
          <EmergencyBadge emergency={supportCase.emergency} />
          <StatusBadge status={supportCase.status} />
        </div>
      </div>

      <p className="case-card-desc">{supportCase.description}</p>

      <div className="case-tags-row">
        {supportCase.categories.map((cat) => (
          <span key={cat} className="category-chip">
            {cat}
          </span>
        ))}
      </div>

      <div className="case-meta-grid">
        <span>
          <Calendar size={14} /> Submitted {formatDateTime(supportCase.createdAt)}
        </span>
        {isInProgress && (
          <span>
            <UserCheck size={14} /> Assigned to{" "}
            <strong>{supportCase.assignedCommitteeName ?? "Committee Member"}</strong>
          </span>
        )}
      </div>

      {isWaiting && (
        <div className="waiting-notice-box">
          <Lock size={15} />
          <span>
            Your case has been submitted successfully. A committee member will review
            and open your request soon. Formal case chat is locked until acceptance.
          </span>
        </div>
      )}

      <div className="case-card-footer">
        <button
          type="button"
          className={`btn btn-sm ${isInProgress ? "btn-primary" : "btn-secondary"}`}
          onClick={() => onViewDetails(supportCase.id)}
        >
          {isInProgress ? <MessageSquare size={15} /> : <Lock size={15} />}
          <span>{isInProgress ? "Open Case Chat" : "View Case Details"}</span>
        </button>

        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onCloseCase(supportCase)}
        >
          <XCircle size={15} />
          <span>Close Case</span>
        </button>
      </div>
    </article>
  );
}
