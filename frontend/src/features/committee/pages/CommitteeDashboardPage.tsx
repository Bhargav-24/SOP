import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  Briefcase,
  Inbox,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import PageHeader from "../../../shared/components/PageHeader";
import type { SupportCase } from "../../../types/support";
import CurrentlyHandlingCard from "../components/CurrentlyHandlingCard";
import QueueCard from "../components/QueueCard";

export default function CommitteeDashboardPage() {
  const {
    requestQueue,
    casesLoaded,
    realtimeConnectionStatus,
    realtimeConnectionError,
    committeeHandlingCase,
    studentsHelpedCount,
    acceptCase,
    resolveCase,
    showToast,
  } = useSupport();
  const navigate = useNavigate();

  const [caseToResolve, setCaseToResolve] = useState<SupportCase | null>(null);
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

    </div>
  );
}
