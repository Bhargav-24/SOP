import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  FilePlus2,
  FolderOpen,
  HeartHandshake,
  MessageCircleHeart,
} from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import EmptyState from "../../../shared/components/EmptyState";
import Modal from "../../../shared/components/Modal";
import type { SupportCase } from "../../../types/support";
import CaseCard from "../components/CaseCard";
import RequestFormModal from "../components/RequestFormModal";

export default function StudentDashboardPage() {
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
      <section className="welcome-hero-card">
        <div className="welcome-hero-copy">
          <span className="eyebrow">STUDENT SUPPORT DASHBOARD</span>
          <h1>We&apos;re here for you.</h1>
          <p>
            Whether you just want to talk something through or need structured support
            from our student committee, you can take things at your own pace.
          </p>
        </div>

        <div className="welcome-cta-center">
          {activeCount < 2 && (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setRequestModalOpen(true)}
            >
              <FilePlus2 size={18} />
              Make a Request
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => navigate("/student/guidance")}
          >
            <MessageCircleHeart size={18} />
            Guidance Desk
          </button>
        </div>
      </section>

      <section className="counter-strip">
        <div className="counter-metric">
          <HeartHandshake size={18} />
          <strong>Active Requests: {activeCount} / 2</strong>
        </div>
        <p>
          {activeCount === 2
            ? "You've reached the limit of 2 active cases. Close one to make a new request."
            : "Students may maintain up to two active support cases at a time."}
        </p>
      </section>

      {activeCount === 0 && (
        <EmptyState
          icon={<FolderOpen size={26} />}
          title="You haven't submitted any support cases yet."
          description="Need informal advice first? Visit the Guidance Desk anytime. Ready for dedicated one-to-one support? Click Make a Request above."
          actionLabel="Make a Request"
          onAction={() => setRequestModalOpen(true)}
        />
      )}

      {activeCount === 1 && (
        <section className="dashboard-split-one">
          <div className="upper-case-slot">
            <div className="section-subhead">
              <h2>Your Active Case</h2>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => navigate("/student/cases")}
              >
                View in My Cases
              </button>
            </div>
            <CaseCard
              supportCase={studentActiveCases[0]}
              onViewDetails={(id) => navigate(`/student/cases/${id}`)}
              onCloseCase={setCaseToClose}
            />
          </div>

          <div className="surface-card second-slot-card">
            <div className="second-slot-copy">
              <span className="eyebrow">1 SLOT AVAILABLE</span>
              <h3>Need to raise a second support request?</h3>
              <p>
                You currently have 1 active case. If another unrelated concern comes up,
                you can submit one additional formal request.
              </p>
            </div>
            <div className="second-slot-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRequestModalOpen(true)}
              >
                <FilePlus2 size={17} />
                Make a Request
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate("/student/guidance")}
              >
                <MessageCircleHeart size={17} />
                Guidance Desk
              </button>
            </div>
          </div>
        </section>
      )}

      {activeCount === 2 && (
        <section className="dashboard-split-two">
          <div className="limit-alert-banner" role="status">
            <AlertCircle size={18} />
            <span>
              You&apos;ve reached the limit of 2 active cases. Close one to make a new
              request.
            </span>
          </div>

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

          <div className="guidance-always-banner">
            <div>
              <strong>Guidance Desk remains open</strong>
              <p>
                Even while at the 2-case limit, you can still chat informally with a
                committee member.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/student/guidance")}
            >
              <MessageCircleHeart size={16} />
              Open Guidance Desk
            </button>
          </div>
        </section>
      )}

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
            Closing this case marks it as <strong>Resolved</strong>, disables further
            messages, and moves it to your History and the committee&apos;s History.
          </p>
          <div className="modal-actions-row">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCaseToClose(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={confirmCloseCase}
            >
              Confirm Close Case
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
