import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Archive,
  Award,
  Briefcase,
  Calendar,
  Clock,
  Eye,
  GraduationCap,
  History,
  Inbox,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ArchiveModal from "../../../shared/components/ArchiveModal";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import PageHeader from "../../../shared/components/PageHeader";
import { EmergencyBadge, StatusBadge } from "../../../shared/components/StatusBadge";
import type { SupportCase } from "../../../types/support";
import { getRetentionExpiryDate } from "../../../utils/caseHelpers";
import { formatDate } from "../../../utils/formatters";
import CurrentlyHandlingCard from "../components/CurrentlyHandlingCard";
import QueueCard from "../components/QueueCard";

export default function CommitteeDashboardPage() {
  const {
    requestQueue,
    casesLoaded,
    realtimeConnectionStatus,
    realtimeConnectionError,
    committeeHandlingCase,
    committeeResolvedCases,
    studentsHelpedCount,
    acceptCase,
    resolveCase,
    showToast,
  } = useSupport();
  const navigate = useNavigate();

  const [caseToResolve, setCaseToResolve] = useState<SupportCase | null>(null);
  const [archiveCase, setArchiveCase] = useState<SupportCase | null>(null);
  const previousQueueIds = useRef<Set<string> | null>(null);
  const animationTimer = useRef<number | null>(null);
  const [animatingCaseIds, setAnimatingCaseIds] = useState<Set<string>>(
    () => new Set(),
  );

  const emergencyCount = requestQueue.filter((c) => c.emergency).length;
  const canAcceptNew = !committeeHandlingCase;

  useEffect(() => {
    if (!casesLoaded) {
      previousQueueIds.current = null;
      return;
    }

    const currentIds = new Set(requestQueue.map((item) => item.id));
    if (previousQueueIds.current === null) {
      previousQueueIds.current = currentIds;
      return;
    }

    const addedIds = [...currentIds].filter(
      (id) => !previousQueueIds.current?.has(id),
    );
    previousQueueIds.current = currentIds;
    if (addedIds.length === 0) return;

    setAnimatingCaseIds(new Set(addedIds));
    if (animationTimer.current !== null) {
      window.clearTimeout(animationTimer.current);
    }
    animationTimer.current = window.setTimeout(() => {
      setAnimatingCaseIds(new Set());
      animationTimer.current = null;
    }, 1400);
  }, [casesLoaded, requestQueue]);

  useEffect(
    () => () => {
      if (animationTimer.current !== null) {
        window.clearTimeout(animationTimer.current);
      }
    },
    [],
  );

  async function handleAccept(caseId: string) {
    const res = await acceptCase(caseId);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    navigate(`/committee/cases/${caseId}`);
  }

  async function handleConfirmResolve() {
    if (!caseToResolve) return;
    const result = await resolveCase(caseToResolve.id, "committee");
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    setCaseToResolve(null);
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="COMMITTEE WORKSPACE"
        title="Committee Dashboard"
        description="Review incoming student requests, coordinate one active case at a time, and track resolved support history."
      />

      {/* Derived Overview Metrics */}
      <section className="metrics-grid" aria-label="Committee overview metrics">
        <article className="surface-card metric-card">
          <div className="metric-icon">
            <Inbox size={18} />
          </div>
          <div>
            <span className="metric-label">Incoming Requests</span>
            <strong className="metric-value">{requestQueue.length}</strong>
          </div>
        </article>

        <article className="surface-card metric-card metric-card-urgent">
          <div className="metric-icon">
            <ShieldAlert size={18} />
          </div>
          <div>
            <span className="metric-label">Emergency Requests</span>
            <strong className="metric-value">{emergencyCount}</strong>
          </div>
        </article>

        <article className="surface-card metric-card">
          <div className="metric-icon">
            <Briefcase size={18} />
          </div>
          <div>
            <span className="metric-label">Currently Handling</span>
            <strong className="metric-value">{committeeHandlingCase ? 1 : 0}</strong>
          </div>
        </article>

        <article className="surface-card metric-card">
          <div className="metric-icon">
            <Award size={18} />
          </div>
          <div>
            <span className="metric-label">Students Helped</span>
            <strong className="metric-value">{studentsHelpedCount}</strong>
          </div>
        </article>
      </section>

      {/* Section 1: Request Queue (Always Visible) */}
      <section className="committee-section" aria-labelledby="queue-heading">
        <div className="section-heading-bar">
          <div>
            <span className="eyebrow">SECTION 1 · PRIORITY ORDERED</span>
            <h2 id="queue-heading">Request Queue ({requestQueue.length})</h2>
          </div>
          <div className="queue-heading-actions">
            <span className="queue-rule-pill">
              Emergency first · Oldest first within each group
            </span>
            <span
              className={`realtime-status realtime-status-${realtimeConnectionStatus}`}
              role="status"
              title={realtimeConnectionError ?? undefined}
            >
              <span className="realtime-status-dot" aria-hidden="true" />
              {realtimeConnectionStatus === "connected"
                ? "Live updates"
                : realtimeConnectionStatus === "connecting"
                  ? "Connecting…"
                  : "Live updates unavailable"}
            </span>
          </div>
        </div>

        {!canAcceptNew && (
          <div className="limit-alert-banner" role="status">
            <AlertTriangle size={17} />
            <span>
              You are currently handling another case. Resolve it before accepting a
              new request.
            </span>
          </div>
        )}

        {requestQueue.length === 0 ? (
          <EmptyState
            icon={<Inbox size={26} />}
            title="No new support requests at the moment."
            description="When students submit formal support cases, emergency requests will appear first, followed by standard requests oldest-first."
          />
        ) : (
          <div className="vertical-cases-stack">
            {requestQueue.map((item) => (
              <QueueCard
                key={item.id}
                supportCase={item}
                canAccept={canAcceptNew}
                isNew={animatingCaseIds.has(item.id)}
                onViewRequest={(id) => navigate(`/committee/cases/${id}/review`)}
                onAcceptCase={handleAccept}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Currently Handling (Always Visible) */}
      <section className="committee-section" aria-labelledby="handling-heading">
        <div className="section-heading-bar">
          <div>
            <span className="eyebrow">SECTION 2 · MAX 1 ACTIVE CASE</span>
            <h2 id="handling-heading">
              Currently Handling ({committeeHandlingCase ? 1 : 0} / 1)
            </h2>
          </div>
        </div>

        {!committeeHandlingCase ? (
          <EmptyState
            icon={<UserCheck size={26} />}
            title="You are not handling any cases."
            description="Accept an incoming request from the queue above to begin coordinating support with the student."
          />
        ) : (
          <CurrentlyHandlingCard
            supportCase={committeeHandlingCase}
            onOpenChat={(id) => navigate(`/committee/cases/${id}`)}
            onResolve={setCaseToResolve}
          />
        )}
      </section>

      {/* Section 3: History (Always Visible) */}
      <section className="committee-section" aria-labelledby="history-heading">
        <div className="section-heading-bar">
          <div>
            <span className="eyebrow">SECTION 3 · 1-YEAR RETENTION</span>
            <h2 id="history-heading">
              History ({committeeResolvedCases.length})
            </h2>
          </div>
        </div>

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
            icon={<History size={26} />}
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
      </section>

      {caseToResolve && (
        <Modal
          title={`Resolve Case ${caseToResolve.caseNumber}?`}
          subtitle={caseToResolve.uniqueCaseId}
          onClose={() => setCaseToResolve(null)}
          maxWidth={440}
        >
          <p className="modal-copy">
            Resolving this case disables further messaging, moves the case to both
            parties&apos; History, and increments your Students Helped milestone count.
          </p>
          <div className="modal-actions-row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCaseToResolve(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmResolve}
            >
              Confirm Resolve Case
            </button>
          </div>
        </Modal>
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
