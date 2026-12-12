import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive,
  Calendar,
  Clock,
  Eye,
  GraduationCap,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ArchiveModal from "../../../shared/components/ArchiveModal";
import EmptyState from "../../../shared/components/EmptyState";
import PageHeader from "../../../shared/components/PageHeader";
import {
  EmergencyBadge,
  StatusBadge,
} from "../../../shared/components/StatusBadge";
import type { SupportCase } from "../../../types/support";
import { getRetentionExpiryDate } from "../../../utils/caseHelpers";
import { formatDate } from "../../../utils/formatters";

export default function CommitteeHistoryPage() {
  const { committeeResolvedCases } = useSupport();
  const navigate = useNavigate();
  const [archiveCase, setArchiveCase] = useState<SupportCase | null>(null);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="COMMITTEE WORKSPACE"
        title="Case History"
        description="Review resolved cases handled by you or your committee."
      />

      <div className="info-callout info-callout-compact">
        <Clock size={16} />
        <p>
          Resolved cases are retained for <strong>one year</strong> from resolution
          and deleted automatically afterwards by the backend. Download ZIP archives
          (PDF report + attachments) while active.
        </p>
      </div>

      {committeeResolvedCases.length === 0 ? (
        <EmptyState
          icon="◷"
          title="No previously handled cases."
          description="Cases resolved by you or the student you supported will appear here for one year."
        />
      ) : (
        <div className="vertical-cases-stack">
          {committeeResolvedCases.map((item) => {
            const retentionUntil = getRetentionExpiryDate(item.resolvedAt);
            return (
              <article key={item.id} className="surface-card case-card">
                <div className="case-card-top">
                  <div className="case-id-group">
                    <span className="case-num-label">Case {item.caseNumber}</span>
                    <span className="case-uid-chip">{item.uniqueCaseId}</span>
                  </div>
                  <div className="case-status-group">
                    <EmergencyBadge emergency={item.emergency} />
                    <StatusBadge status={item.status} />
                  </div>
                </div>

                <div className="student-identifier-row">
                  <GraduationCap size={15} />
                  <strong>{item.studentName}</strong>
                  <span>({item.studentRollNumber})</span>
                </div>

                <p className="case-card-desc">{item.description}</p>

                <div className="case-tags-row">
                  {item.categories.map((cat) => (
                    <span key={cat} className="category-chip">
                      {cat}
                    </span>
                  ))}
                </div>

                <div className="case-meta-grid">
                  <span>
                    <Calendar size={14} /> Resolved: {formatDate(item.resolvedAt)}
                  </span>
                  {retentionUntil && (
                    <span>
                      <Clock size={14} /> Retained until:{" "}
                      {formatDate(retentionUntil)}
                    </span>
                  )}
                </div>

                <div className="case-card-footer">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/committee/cases/${item.id}`)}
                  >
                    <Eye size={15} />
                    View Details
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setArchiveCase(item)}
                  >
                    <Archive size={15} />
                    Download Archive
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {archiveCase && (
        <ArchiveModal
          supportCase={archiveCase}
          onClose={() => setArchiveCase(null)}
        />
      )}
    </div>
  );
}
