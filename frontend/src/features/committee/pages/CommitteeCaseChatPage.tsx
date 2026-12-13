import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Archive,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import { caseFileService } from "../../../services/caseFileService";
import ArchiveModal from "../../../shared/components/ArchiveModal";
import ChatThread from "../../../shared/components/ChatThread";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import { EmergencyBadge, StatusBadge } from "../../../shared/components/StatusBadge";
import type { CaseAttachment } from "../../../types/support";
import { formatDateTime, formatFileSize } from "../../../utils/formatters";

export default function CommitteeCaseChatPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const {
    cases,
    committeeProfile,
    sendCaseMessage,
    resolveCase,
    markCaseRead,
    showToast,
  } = useSupport();

  const [confirmResolveOpen, setConfirmResolveOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const supportCase = cases.find((c) => c.id === caseId);

  useEffect(() => {
    if (supportCase && supportCase.unreadForCommittee) {
      markCaseRead(supportCase.id, "committee");
    }
  }, [supportCase, markCaseRead]);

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
          title="Case not found"
          description="This support case could not be found."
          actionLabel="Return to Dashboard"
          onAction={() => navigate("/committee")}
        />
      </div>
    );
  }

  const isResolved = supportCase.status === "Resolved";

  async function handleSend(
    text: string,
    attachments: CaseAttachment[],
  ): Promise<boolean> {
    if (!supportCase) return false;
    const result = await sendCaseMessage(
      supportCase.id,
      "committee",
      text,
      attachments,
    );
    return result.ok;
  }

  async function handleConfirmResolve() {
    if (!supportCase) return;
    const result = await resolveCase(supportCase.id, "committee");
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
          className="back-link-btn"
          onClick={() => navigate("/committee")}
        >
          <ArrowLeft size={16} /> Back to Committee Dashboard
        </button>

        <div className="case-details-top-actions">
          {isResolved ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setArchiveOpen(true)}
            >
              <Archive size={15} />
              Download Archive
            </button>
          ) : null}
        </div>
      </div>

      <section className="surface-card case-summary-panel">
        <div className="case-card-top">
          <div className="case-id-group">
            <h1 className="case-details-heading">Case {supportCase.caseNumber}</h1>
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

        <p className="case-full-description">{supportCase.description}</p>

        <div className="case-tags-row">
          {supportCase.categories.map((cat) => (
            <span key={cat} className="category-chip">
              {cat}
            </span>
          ))}
        </div>

        <div className="case-meta-grid case-meta-detailed">
          <span>
            <Calendar size={14} /> Submitted: {formatDateTime(supportCase.createdAt)}
          </span>
          {supportCase.resolvedAt && (
            <span>
              <CheckCircle2 size={14} /> Resolved:{" "}
              {formatDateTime(supportCase.resolvedAt)} (by{" "}
              {supportCase.resolvedByName ?? "—"})
            </span>
          )}
        </div>
      </section>

      <ChatThread
        heading={`Case ${supportCase.caseNumber} — Formal Coordination`}
        subtitle={`Student: ${supportCase.studentName} (${supportCase.studentRollNumber})`}
        currentRole="committee"
        currentUserName={committeeProfile.fullName}
        messages={supportCase.messages}
        onSend={handleSend}
        placeholder="Write a supportive message or request additional documents..."
        emptyTitle="Begin case communication"
        emptyDescription="Introduce yourself and gather details from the student."
        allowAttachments={!isResolved}
        disabled={isResolved}
        disabledMessage="This case has been resolved. Further messaging is disabled."
      />

      {!isResolved && (
        <div className="case-resolve-action">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setConfirmResolveOpen(true)}
          >
            <CheckCircle2 size={15} />
            Resolve Case
          </button>
        </div>
      )}

      <section className="surface-card attachments-drawer">
        <div className="section-subhead">
          <h3>Case Documents ({supportCase.attachments.length})</h3>
        </div>
        {supportCase.attachments.length === 0 ? (
          <p className="muted-text">No documents have been uploaded yet.</p>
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

      {confirmResolveOpen && (
        <Modal
          title={`Resolve Case ${supportCase.caseNumber}?`}
          subtitle={supportCase.uniqueCaseId}
          onClose={() => setConfirmResolveOpen(false)}
          maxWidth={440}
        >
          <p className="modal-copy">
            Resolving this case marks it as <strong>Resolved</strong>, disables further
            messages, moves it to both parties&apos; History, and frees your slot to
            accept another student request.
          </p>
          <div className="modal-actions-row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setConfirmResolveOpen(false)}
            >
              Keep Case Active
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

      {archiveOpen && (
        <ArchiveModal
          supportCase={supportCase}
          onClose={() => setArchiveOpen(false)}
        />
      )}
    </div>
  );
}
