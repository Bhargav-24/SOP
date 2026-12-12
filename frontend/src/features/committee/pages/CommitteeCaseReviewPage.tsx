import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  FileText,
  GraduationCap,
  Info,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import EmptyState from "../../../shared/components/EmptyState";
import { EmergencyBadge, StatusBadge } from "../../../shared/components/StatusBadge";
import { formatDateTime } from "../../../utils/formatters";

export default function CommitteeCaseReviewPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const { cases, committeeHandlingCase, acceptCase, showToast } = useSupport();

  const supportCase = cases.find((c) => c.id === caseId);

  if (!supportCase) {
    return (
      <div className="page-stack">
        <button
          type="button"
          className="back-link-btn"
          onClick={() => navigate("/committee")}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <EmptyState
          icon={<FileText size={26} />}
          title="Request not found"
          description="This support request is no longer available."
          actionLabel="Back to Dashboard"
          onAction={() => navigate("/committee")}
        />
      </div>
    );
  }

  const isWaiting = supportCase.status === "Awaiting Acceptance";
  const canAccept = isWaiting && !committeeHandlingCase;

  async function handleAccept() {
    if (!supportCase) return;
    const res = await acceptCase(supportCase.id);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    navigate(`/committee/cases/${supportCase.id}`);
  }

  return (
    <div className="page-stack">
      <div className="case-details-topbar">
        <button
          type="button"
          className="back-link-btn"
          onClick={() => navigate("/committee")}
        >
          <ArrowLeft size={16} /> Back to Request Queue
        </button>
      </div>

      {!committeeHandlingCase ? null : (
        <div className="limit-alert-banner" role="status">
          <AlertTriangle size={18} />
          <span>
            You are currently handling another case. Resolve it before accepting a new
            request.
          </span>
        </div>
      )}

      <section className="surface-card case-summary-panel">
        <div className="case-card-top">
          <div className="case-id-group">
            <h1 className="case-details-heading">
              Review Case {supportCase.caseNumber}
            </h1>
            <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>
          </div>
          <div className="case-status-group">
            <EmergencyBadge emergency={supportCase.emergency} />
            <StatusBadge status={supportCase.status} />
          </div>
        </div>

        <div className="review-student-box">
          <GraduationCap size={18} />
          <div>
            <strong>{supportCase.studentName}</strong>
            <span>
              Student ID: {supportCase.studentRollNumber} ·{" "}
              {supportCase.studentDepartment}
            </span>
          </div>
        </div>

        <div className="review-section">
          <span className="eyebrow">ISSUE DESCRIPTION</span>
          <p className="case-full-description">{supportCase.description}</p>
        </div>

        <div className="review-section">
          <span className="eyebrow">SELECTED CATEGORIES</span>
          <div className="case-tags-row">
            {supportCase.categories.map((cat) => (
              <span key={cat} className="category-chip">
                {cat}
              </span>
            ))}
          </div>
        </div>

        <div className="case-meta-grid case-meta-detailed">
          <span>
            <Calendar size={14} /> Submitted: {formatDateTime(supportCase.createdAt)}
          </span>
        </div>

        <div className="info-callout info-callout-compact">
          <Info size={16} />
          <p>
            No initial document attachments are included at submission. Supporting
            files can be exchanged inside the formal case chat after you accept this
            case.
          </p>
        </div>

        <div className="case-card-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate("/committee")}
          >
            Back to Queue
          </button>

          {isWaiting ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canAccept}
              onClick={handleAccept}
            >
              <Check size={16} />
              Accept Case
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/committee/cases/${supportCase.id}`)}
            >
              Open Case Chat
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
