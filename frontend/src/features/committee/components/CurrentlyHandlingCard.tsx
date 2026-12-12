import {
  Calendar,
  CheckCircle2,
  GraduationCap,
  MessageSquare,
} from "lucide-react";
import type { SupportCase } from "../../../types/support";
import {
  EmergencyBadge,
  NewMessageBadge,
  StatusBadge,
} from "../../../shared/components/StatusBadge";
import { formatDateTime } from "../../../utils/formatters";

type CurrentlyHandlingCardProps = {
  supportCase: SupportCase;
  onOpenChat: (caseId: string) => void;
  onResolve: (supportCase: SupportCase) => void;
};

export default function CurrentlyHandlingCard({
  supportCase,
  onOpenChat,
  onResolve,
}: CurrentlyHandlingCardProps) {
  return (
    <article
      className="surface-card case-card case-card-active-handling"
      onClick={() => onOpenChat(supportCase.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenChat(supportCase.id);
        }
      }}
    >
      <div className="case-card-top">
        <div className="case-id-group">
          <span className="case-num-label">Case {supportCase.caseNumber}</span>
          <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>
          {supportCase.unreadForCommittee && <NewMessageBadge />}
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

      <div
        className="case-card-footer"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onOpenChat(supportCase.id)}
        >
          <MessageSquare size={15} />
          View Details &amp; Case Chat
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onResolve(supportCase)}
        >
          <CheckCircle2 size={15} />
          Resolve Case
        </button>
      </div>
    </article>
  );
}
