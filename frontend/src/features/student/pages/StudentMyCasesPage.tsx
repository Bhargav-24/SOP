import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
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
    <div>
      <PageHeader
        eyebrow="YOUR SUPPORT"
        title="My Cases"
        description="Follow your requests and continue the conversation once a case is opened."
        actions={
          activeCount < 2 ? (
            <button
              type="button"
              className="button button-primary button-small"
              onClick={() => setRequestModalOpen(true)}
            >
              <FilePlus2 size={15} />
              Make a request
            </button>
          ) : undefined
        }
      />

      <div className="page-count">{activeCount} of 2 active requests</div>

      {activeCount === 0 ? (
        <EmptyState
          icon="＋"
          title="No active requests"
          description="When you need more continued support, you can make a request here."
          actionLabel="Make a request"
          onAction={() => setRequestModalOpen(true)}
        />
      ) : (
        <div className="case-list">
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

      {activeCount === 2 && (
        <div className="limit-note" role="status">
          You&apos;ve reached the limit of 2 active cases. Close one to make a new
          request.
        </div>
      )}

      <button
        type="button"
        className="always-there"
        onClick={() => navigate("/student/guidance")}
      >
        <span>♡</span>
        <p>
          <strong>The Guidance Desk is always there.</strong>
          <br />
          Talk to a committee member without opening a formal case.
        </p>
        <span className="muted-arrow">→</span>
      </button>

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
              className="button button-outline button-small"
              onClick={() => setCaseToClose(null)}
            >
              Keep Case Open
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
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
