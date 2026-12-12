import { Calendar } from "lucide-react";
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
  compact?: boolean;
};

export default function CaseCard({
  supportCase,
  onViewDetails,
  onCloseCase,
  compact = false,
}: CaseCardProps) {
  const isInProgress = supportCase.status === "In Progress";

  return (
    <article className={`case-card ${compact ? "case-card-compact" : ""}`}>
      <div className="case-card-head">
        <div className="case-id-group">
          <span className="case-number">CASE {supportCase.caseNumber}</span>
          {!compact && <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>}
          {supportCase.unreadForStudent && <NewMessageBadge />}
        </div>
        <div className="case-status-group">
          {supportCase.emergency && <EmergencyBadge emergency={supportCase.emergency} />}
          <StatusBadge status={supportCase.status} />
        </div>
      </div>

      <p className="case-description">{supportCase.description}</p>

      <div className="case-tags">
        {supportCase.categories.map((cat) => (
          <span key={cat} className="case-tag">
            {cat}
          </span>
        ))}
        {supportCase.emergency && (
          <span className="case-tag case-tag-urgent">Emergency</span>
        )}
      </div>

      <div className="case-meta">
        {isInProgress ? (
          <span>
            Your committee contact:{" "}
            <strong>{supportCase.assignedCommitteeName ?? "Committee member"}</strong>
          </span>
        ) : (
          <span className="waiting-message">
            Your case will be opened soon. The case chat is locked until then.
          </span>
        )}
        {!compact && (
          <span>
            <Calendar size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
            Submitted {formatDateTime(supportCase.createdAt)}
          </span>
        )}
      </div>

      {supportCase.attachments.length > 0 && (
        <p className="attachment-summary">
          {supportCase.attachments.length} supporting file
          {supportCase.attachments.length === 1 ? "" : "s"} shared
        </p>
      )}

      <div className="case-card-actions">
        <button
          type="button"
          className="button button-soft"
          onClick={() => onViewDetails(supportCase.id)}
        >
          {isInProgress ? "Open conversation" : "View case details"}
        </button>

        <button
          type="button"
          className="resolve-button"
          onClick={() => onCloseCase(supportCase)}
        >
          Close case
        </button>
      </div>
    </article>
  );
}
