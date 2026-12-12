import { Calendar, Check, Eye, GraduationCap } from "lucide-react";
import type { SupportCase } from "../../../types/support";
import { EmergencyBadge, StatusBadge } from "../../../shared/components/StatusBadge";
import { formatDateTime } from "../../../utils/formatters";

type QueueCardProps = {
  supportCase: SupportCase;
  canAccept: boolean;
  isNew?: boolean;
  onViewRequest: (caseId: string) => void;
  onAcceptCase: (caseId: string) => void;
};

export default function QueueCard({
  supportCase,
  canAccept,
  isNew = false,
  onViewRequest,
  onAcceptCase,
}: QueueCardProps) {
  return (
    <article
      className={`surface-card case-card ${
        supportCase.emergency ? "case-card-emergency" : ""
      }${isNew ? " case-card-new" : ""}`}
    >
      <div className="case-card-top">
        <div className="case-id-group">
          <span className="case-num-label">Case {supportCase.caseNumber}</span>
          <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>
        </div>
        <div className="case-status-group">
          <EmergencyBadge emergency={supportCase.emergency} />
          <StatusBadge status={supportCase.status} />
        </div>
      </div>

      <div className="student-identifier-row">
        <GraduationCap size={15} />
        <strong>{supportCase.studentName}</strong>
        <span>({supportCase.studentRollNumber})</span>
        <span>· {supportCase.studentDepartment}</span>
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
          <Calendar size={14} /> Submitted: {formatDateTime(supportCase.createdAt)}
        </span>
      </div>

      <div className="case-card-footer">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onViewRequest(supportCase.id)}
        >
          <Eye size={15} />
          View Request
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!canAccept}
          title={
            canAccept
              ? "Accept this case"
              : "You are currently handling another case. Resolve it before accepting a new request."
          }
          onClick={() => onAcceptCase(supportCase.id)}
        >
          <Check size={15} />
          Accept Case
        </button>
      </div>
    </article>
  );
}
