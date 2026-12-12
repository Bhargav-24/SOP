import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, Calendar, Clock, Eye, UserCheck } from "lucide-react";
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
        eyebrow="YOUR SUPPORT"
        title="Case History"
        description="Resolved cases stay here so you can look back on the support you received during the 1-year retention window."
      />

      <div className="info-callout">
        <Clock size={16} />
        <div>
          <strong>One-Year Retention Policy</strong>
          <p>
            Resolved cases are retained for <strong>one year</strong> from the
            resolution date and deleted automatically afterwards. Download your archive
            before expiration.
          </p>
        </div>
      </div>

      {studentResolvedCases.length === 0 ? (
        <EmptyState
          icon="◷"
          title="Your history will appear here"
          description="Once a case is resolved, it will move into your history."
        />
      ) : (
        <div className="case-list">
          {studentResolvedCases.map((item) => {
            const retentionUntil = getRetentionExpiryDate(item.resolvedAt);
            return (
              <article key={item.id} className="case-card history-card">
                <div className="case-card-head">
                  <div className="case-id-group">
                    <span className="case-number">CASE {item.caseNumber}</span>
                    <span className="case-uid-chip">{item.uniqueCaseId}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="case-description">{item.description}</p>

                <div className="case-tags">
                  {item.categories.map((cat) => (
                    <span key={cat} className="case-tag">
                      {cat}
                    </span>
                  ))}
                </div>

                <div className="case-meta-grid">
                  <span>
                    <Calendar size={13} /> Resolved on {formatDate(item.resolvedAt)}
                  </span>
                  <span>
                    <UserCheck size={13} /> Coordinator:{" "}
                    <strong>{item.assignedCommitteeName ?? "Unassigned"}</strong>
                  </span>
                  {retentionUntil && (
                    <span>
                      <Clock size={13} /> Retained until {formatDate(retentionUntil)}
                    </span>
                  )}
                </div>

                <div className="history-card-footer">
                  <button
                    type="button"
                    className="button button-soft"
                    onClick={() => navigate(`/student/cases/${item.id}`)}
                  >
                    <Eye size={14} />
                    View details
                  </button>
                  <button
                    type="button"
                    className="button button-outline button-small"
                    onClick={() => setArchiveCase(item)}
                  >
                    <Archive size={14} />
                    Download archive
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
