import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, FilePlus2, FolderOpen, MessageCircleHeart } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import PageHeader from "../../../shared/components/PageHeader";
import type { SupportCase } from "../../../types/support";
import CaseCard from "../components/CaseCard";
import RequestFormModal from "../components/RequestFormModal";

export default function StudentMyCasesPage() {
  const { studentActiveCases, resolveCase, showToast } = useSupport();
  const navigate = useNavigate();

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [caseToClose, setCaseToClose] = useState<SupportCase | null>(null);

  const activeCount = studentActiveCases.length;

  async function confirmCloseCase() {
    if (!caseToClose) return;
    const result = await resolveCase(caseToClose.id, "student");
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    setCaseToClose(null);
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="FORMAL SUPPORT"
        title="My Cases"
        description="Track your submitted support requests, view acceptance updates, and communicate once your case is opened."
        actions={
          activeCount < 2 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setRequestModalOpen(true)}
            >
              <FilePlus2 size={17} />
              Make a Request
            </button>
          ) : undefined
        }
      />

      <section className="counter-strip">
        <strong>Active Requests: {activeCount} / 2</strong>
        {activeCount === 2 ? (
          <span className="counter-warning">
            <AlertCircle size={15} />
            You&apos;ve reached the limit of 2 active cases. Close one to make a new
            request.
          </span>
        ) : (
          <span>
            Formal case chat and document uploads unlock once a committee member
            accepts your request.
          </span>
        )}
      </section>

      {activeCount === 0 ? (
        <EmptyState
          icon={<FolderOpen size={26} />}
          title="You haven't submitted any support cases yet."
          description="When you submit a formal support request, it will appear here with its live status and assigned committee member."
          actionLabel="Make a Request"
          onAction={() => setRequestModalOpen(true)}
        />
      ) : (
        <div className="vertical-cases-stack">
          {studentActiveCases.map((item) => (
            <CaseCard
              key={item.id}
              supportCase={item}
              onViewDetails={(id) => navigate(`/student/cases/${id}`)}
              onCloseCase={setCaseToClose}
            />
          ))}
        </div>
      )}

      <div className="guidance-always-banner">
        <div>
          <strong>Have a general question instead?</strong>
          <p>
            The Guidance Desk is staffed by real committee members and never creates a
            formal case automatically.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/student/guidance")}
        >
          <MessageCircleHeart size={16} />
          Guidance Desk
        </button>
      </div>

      {requestModalOpen && (
        <RequestFormModal
          onClose={() => setRequestModalOpen(false)}
          onOpenGuidance={() => {
            setRequestModalOpen(false);
            navigate("/student/guidance");
          }}
        />
      )}

      {caseToClose && (
        <Modal
          title={`Close Case ${caseToClose.caseNumber}?`}
          subtitle={caseToClose.uniqueCaseId}
          onClose={() => setCaseToClose(null)}
          maxWidth={440}
        >
          <p className="modal-copy">
            Are you sure you want to close this case? Once resolved, further messaging is
            disabled and the record moves to History.
          </p>
          <div className="modal-actions-row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCaseToClose(null)}
            >
              Keep Case Open
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={confirmCloseCase}
            >
              Close Case
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
