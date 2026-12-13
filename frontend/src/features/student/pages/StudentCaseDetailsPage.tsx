import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Archive,
  Calendar,
  CheckCircle2,
  FileText,
  Lock,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import { caseFileService } from "../../../services/caseFileService";
import ArchiveModal from "../../../shared/components/ArchiveModal";
import ChatThread from "../../../shared/components/ChatThread";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import PageHeader from "../../../shared/components/PageHeader";
import { EmergencyBadge, StatusBadge } from "../../../shared/components/StatusBadge";
import type { CaseAttachment } from "../../../types/support";
import { formatDateTime, formatFileSize } from "../../../utils/formatters";
import ResponseReminderBanner from "../components/ResponseReminderBanner";

export default function StudentCaseDetailsPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const {
    cases,
    studentProfile,
    sendCaseMessage,
    resolveCase,
    markCaseRead,
    showToast,
  } = useSupport();

  const [confirmResolveOpen, setConfirmResolveOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const supportCase = cases.find(
    (c) => c.id === caseId && c.studentEmail === studentProfile.email,
  );

  useEffect(() => {
    if (supportCase && supportCase.unreadForStudent) {
      markCaseRead(supportCase.id, "student");
    }
  }, [supportCase, markCaseRead]);

  if (!supportCase) {
    return (
      <div className="page-stack">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/student/cases")}
        >
          ← Back to My Cases
        </button>
        <EmptyState
          icon="▤"
          title="Case not found"
          description="This support case could not be located."
          actionLabel="Return to My Cases"
          onAction={() => navigate("/student/cases")}
        />
      </div>
    );
  }

  const isWaiting = supportCase.status === "Awaiting Acceptance";
  const isInProgress = supportCase.status === "In Progress";
  const isResolved = supportCase.status === "Resolved";

  async function handleSend(
    text: string,
    attachments: CaseAttachment[],
  ): Promise<boolean> {
    if (!supportCase) return false;
    const result = await sendCaseMessage(
      supportCase.id,
      "student",
      text,
      attachments,
    );
    return result.ok;
  }

  async function handleConfirmResolve() {
    if (!supportCase) return;
    const result = await resolveCase(supportCase.id, "student");
    if (!result.ok) {
      showToast(result.error);
      return;
    }

    setConfirmResolveOpen(false);
  }

  async function handleDownload(att: CaseAttachment) {
    if (!att.path) {
      showToast("This attachment is not available for download.");
      return;
    }
    try {
      await caseFileService.download(att.path, att.name);
    } catch (error: unknown) {
      showToast(
        error instanceof Error
          ? error.message
          : "Could not download attachment.",
      );
    }
  }

  return (
    <div className="page-stack">
      <div className="case-details-topbar">
        <button
          type="button"
          className="back-button"
          onClick={() =>
            navigate(isResolved ? "/student/history" : "/student/cases")
          }
        >
          ← {isResolved ? "Back to History" : "Back to My Cases"}
        </button>

        <div className="case-details-top-actions">
          {isResolved ? (
            <button
              type="button"
              className="button button-soft"
              onClick={() => setArchiveOpen(true)}
            >
              <Archive size={15} />
              Download archive
            </button>
          ) : null}
        </div>
      </div>

      <PageHeader
        eyebrow={`CASE ${supportCase.caseNumber}`}
        title={isWaiting ? "Request awaiting acceptance" : "Your case conversation"}
        description={`Your committee contact: ${
          supportCase.assignedCommitteeName ?? "Pending committee acceptance"
        }`}
      />

      <section className="surface-card case-summary-panel">
        <div className="case-card-head">
          <div className="case-id-group">
            <span className="case-number">CASE {supportCase.caseNumber}</span>
            <span className="case-uid-chip">{supportCase.uniqueCaseId}</span>
          </div>
          <div className="case-status-group">
            <EmergencyBadge emergency={supportCase.emergency} />
            <StatusBadge status={supportCase.status} />
          </div>
        </div>

        <p className="case-full-description">{supportCase.description}</p>

        <div className="case-tags">
          {supportCase.categories.map((cat) => (
            <span key={cat} className="case-tag">
              {cat}
            </span>
          ))}
        </div>

        <div className="case-meta-grid case-meta-detailed">
          <span>
            <Calendar size={13} /> Submitted: {formatDateTime(supportCase.createdAt)}
          </span>
          <span>
            <UserCheck size={13} /> Assigned Committee Member:{" "}
            <strong>
              {supportCase.assignedCommitteeName ?? "Pending assignment"}
            </strong>
          </span>
          {supportCase.resolvedAt && (
            <span>
              <CheckCircle2 size={13} /> Resolved:{" "}
              {formatDateTime(supportCase.resolvedAt)} (by{" "}
              {supportCase.resolvedByName ?? "—"})
            </span>
          )}
        </div>
      </section>

      {isWaiting && (
        <section className="surface-card locked-chat-panel">
          <div className="locked-chat-icon">
            <Lock size={22} />
          </div>
          <h2>Formal Case Chat Locked</h2>
          <p>
            Your case has been submitted successfully. A committee member will review
            and open your request soon.
          </p>
          <small>
            Once accepted, formal messaging and supporting document uploads will unlock
            here automatically.
          </small>
        </section>
      )}

      {isInProgress && <ResponseReminderBanner />}

      {(isInProgress || isResolved) && (
        <>
          <ChatThread
            heading={`Case ${supportCase.caseNumber}`}
            subtitle={
              isResolved
                ? "Resolved conversation"
                : `Private conversation · ${
                    supportCase.assignedCommitteeName ?? "Committee member"
                  }`
            }
            currentRole="student"
            currentUserName={studentProfile.fullName}
            messages={supportCase.messages}
            onSend={handleSend}
            placeholder="Write a message..."
            emptyTitle="Your conversation starts here"
            emptyDescription="Share any details that might help your committee contact support you."
            allowAttachments={!isResolved}
            disabled={isResolved}
            disabledMessage="This case has been resolved. Further messaging is disabled."
          />

          {isInProgress && (
            <div className="case-resolve-action">
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() => setConfirmResolveOpen(true)}
              >
                <XCircle size={15} />
                Resolve this case
              </button>
            </div>
          )}

          <section className="surface-card attachments-drawer">
            <div className="section-subhead">
              <h3>Shared Supporting Documents ({supportCase.attachments.length})</h3>
            </div>
            {supportCase.attachments.length === 0 ? (
              <p className="muted-text">
                No supporting documents have been attached to this case yet.
              </p>
            ) : (
              <ul className="attachments-list">
                {supportCase.attachments.map((att) => (
                  <li key={att.id} className="attachment-list-item">
                    <button
                      type="button"
                      className="attachment-download-button"
                      onClick={() => void handleDownload(att)}
                      title={`Download ${att.name}`}
                    >
                      <FileText size={16} />
                      <div>
                        <strong>{att.name}</strong>
                        <small>
                          {typeof att.size === "number"
                            ? formatFileSize(att.size)
                            : "Stored file"} · Uploaded by {att.uploaderName} on{" "}
                          {formatDateTime(att.uploadedAt)}
                        </small>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {confirmResolveOpen && (
        <Modal
          title={`Resolve Case ${supportCase.caseNumber}?`}
          subtitle={supportCase.uniqueCaseId}
          onClose={() => setConfirmResolveOpen(false)}
          maxWidth={440}
        >
          <p className="modal-copy">
            Resolving this case closes communication for both you and the committee
            member and moves the record to History.
          </p>
          <div className="modal-actions-row">
            <button
              type="button"
              className="button button-outline button-small"
              onClick={() => setConfirmResolveOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="button button-primary button-small"
              onClick={handleConfirmResolve}
            >
              Confirm Resolve Case
            </button>
          </div>
        </Modal>
      )}

      {archiveOpen && (
        <ArchiveModal
          supportCase={supportCase}
          onClose={() => setArchiveOpen(false)}
        />
      )}
    </div>
  );
}
