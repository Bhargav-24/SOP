import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, Calendar, Clock, Eye, History, UserCheck } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ArchiveModal from "../../../shared/components/ArchiveModal";
import EmptyState from "../../../shared/components/EmptyState";
import PageHeader from "../../../shared/components/PageHeader";
import { StatusBadge } from "../../../shared/components/StatusBadge";
import type { SupportCase } from "../../../types/support";
import { getRetentionExpiryDate } from "../../../utils/caseHelpers";
import { formatDate } from "../../../utils/formatters";

export default function StudentHistoryPage() {
  const { studentResolvedCases } = useSupport();
  const navigate = useNavigate();
  const [archiveCase, setArchiveCase] = useState<SupportCase | null>(null);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="CASE ARCHIVE"
        title="History"
        description="View resolved support cases and download case records during the 1-year retention window."
      />

      <div className="info-callout">
        <Clock size={16} />
        <div>
          <strong>One-Year Retention Policy</strong>
          <p>
            Resolved cases are retained for <strong>one year</strong> from the
            resolution date and deleted automatically afterwards. Download your ZIP
            archive (PDF report + original attachments) before expiration. Actual ZIP
            packaging and deletion run on the backend after integration.
          </p>
        </div>
      </div>

      {studentResolvedCases.length === 0 ? (
        <EmptyState
          icon={<History size={26} />}
          title="No resolved cases to display."
          description="Once an active support case is resolved by you or a committee member, it will move here automatically."
        />
      ) : (
        <div className="vertical-cases-stack">
          {studentResolvedCases.map((item) => {
            const retentionUntil = getRetentionExpiryDate(item.resolvedAt);
            return (
              <article key={item.id} className="surface-card case-card">
                <div className="case-card-top">
                  <div className="case-id-group">
                    <span className="case-num-label">Case {item.caseNumber}</span>
                    <span className="case-uid-chip">{item.uniqueCaseId}</span>
                  </div>
                  <StatusBadge status={item.status} />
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
                    <Calendar size={14} /> Resolved on {formatDate(item.resolvedAt)}
                  </span>
                  <span>
                    <UserCheck size={14} /> Coordinator:{" "}
                    <strong>{item.assignedCommitteeName ?? "Unassigned"}</strong>
                  </span>
                  {retentionUntil && (
                    <span>
                      <Clock size={14} /> Retained until {formatDate(retentionUntil)}
                    </span>
                  )}
                </div>

                <div className="case-card-footer">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/student/cases/${item.id}`)}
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
