import { Calendar } from "lucide-react";
import type { CaseStatus, SupportCase } from "../../../types/support";
import type { SupportCase as PreviewSupportCase } from "../types";
import {
  EmergencyBadge,
  NewMessageBadge,
  StatusBadge,
} from "../../../shared/components/StatusBadge";
import { formatDateTime } from "../../../utils/formatters";

type CaseCardProps = {
  supportCase: SupportCase | PreviewSupportCase;
  onViewDetails?: (caseId: string) => void;
  onCloseCase?: (supportCase: SupportCase) => void;
  onOpen?: (supportCase: PreviewSupportCase) => void;
  onResolve?: (caseId: number) => void;
  onPreviewAccept?: (caseId: number) => void;
  compact?: boolean;
};

export default function CaseCard({
  supportCase,
  onViewDetails,
  onCloseCase,
  onOpen,
  onResolve,
  compact = false,
}: CaseCardProps) {
  const isPreview = "tags" in supportCase;
  const displayStatus: CaseStatus =
    supportCase.status === "In progress"
      ? "In Progress"
      : supportCase.status === "Awaiting acceptance"
        ? "Awaiting Acceptance"
        : supportCase.status === "Resolved"
          ? "Resolved"
          : supportCase.status;
  const isInProgress =
    supportCase.status === "In Progress" ||
    supportCase.status === "In progress";
  const caseNumber = supportCase.caseNumber;
  const uniqueCaseId = "uniqueCaseId" in supportCase ? supportCase.uniqueCaseId : undefined;
  const emergency = supportCase.emergency;
  const categories = "categories" in supportCase
    ? supportCase.categories
    : supportCase.tags;
  const attachmentCount = supportCase.attachments.length;
  const unreadForStudent =
    "unreadForStudent" in supportCase ? supportCase.unreadForStudent : false;

  function handleOpen() {
    if (onViewDetails && "uniqueCaseId" in supportCase) {
      onViewDetails(supportCase.id);
    } else if (onOpen && isPreview) {
      onOpen(supportCase);
    }
  }

  function handleClose() {
    if (onCloseCase && "uniqueCaseId" in supportCase) {
      onCloseCase(supportCase);
    } else if (onResolve && typeof supportCase.id === "number") {
      onResolve(supportCase.id);
    }
  }

  return (
    <article className={`case-card ${compact ? "case-card-compact" : ""}`}>
      <div className="case-card-head">
        <div className="case-id-group">
          <span className="case-number">CASE {caseNumber}</span>
          {!compact && uniqueCaseId && <span className="case-uid-chip">{uniqueCaseId}</span>}
          {unreadForStudent && <NewMessageBadge />}
        </div>
        <div className="case-status-group">
          {emergency && <EmergencyBadge emergency={emergency} />}
          <StatusBadge status={displayStatus} />
        </div>
      </div>

      <p className="case-description">{supportCase.description}</p>

      <div className="case-tags">
        {categories.map((cat) => (
          <span key={cat} className="case-tag">
            {cat}
          </span>
        ))}
        {emergency && (
          <span className="case-tag case-tag-urgent">Emergency</span>
        )}
      </div>

      <div className="case-meta">
        {isInProgress ? (
          <span>
            Your committee contact:{" "}
            <strong>{"assignedCommitteeName" in supportCase
              ? supportCase.assignedCommitteeName ?? "Committee member"
              : "Committee member"}</strong>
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

      {attachmentCount > 0 && (
        <p className="attachment-summary">
          {attachmentCount} supporting file
          {attachmentCount === 1 ? "" : "s"} shared
        </p>
      )}

      <div className="case-card-actions">
        <button
          type="button"
          className="button button-soft"
          onClick={handleOpen}
        >
          {isInProgress ? "Open conversation" : "View case details"}
        </button>

        <button
          type="button"
          className="resolve-button"
          onClick={handleClose}
        >
          Close case
        </button>
      </div>
    </article>
  );
}
