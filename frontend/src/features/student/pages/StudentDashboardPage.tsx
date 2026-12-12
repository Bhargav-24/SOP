import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupport } from "../../../context/SupportContext";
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
    <div>
      <div className="page-topline">
        <span>STUDENT SPACE</span>
        <span className="secure-label">
          <span /> Confidential support
        </span>
      </div>

      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="eyebrow">A GOOD PLACE TO BEGIN</div>
          <h1>We&apos;re here for you.</h1>
          <p>Whatever is on your mind, you can take things one step at a time.</p>
        </div>
        <div className="welcome-doodle" aria-hidden="true">
          <span className="doodle-circle">✦</span>
          <span className="doodle-line" />
          <span className="doodle-heart">♡</span>
        </div>
      </section>

      <div className="case-counter">
        <div>
          <strong>
            {activeCount} <span>/ 2</span>
          </strong>
          <small>active requests</small>
        </div>
        <span className="counter-divider" />
        <p>
          {activeCount === 2
            ? "You've reached the limit of 2 active cases. Close one to make a new request."
            : "You can have up to two active support requests at a time."}
        </p>
      </div>

      {activeCount === 0 ? (
        <section className="start-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">HOW CAN WE HELP?</div>
              <h2>Choose what feels right.</h2>
            </div>
          </div>
          <div className="action-grid">
            <button
              type="button"
              className="action-card request-action"
              onClick={() => setRequestModalOpen(true)}
            >
              <span className="action-icon">＋</span>
              <span className="action-text">
                <strong>Make a request</strong>
                <small>Get continued, one-to-one support.</small>
              </span>
              <span className="action-arrow">↗</span>
            </button>
            <button
              type="button"
              className="action-card guidance-action"
              onClick={() => navigate("/student/guidance")}
            >
              <span className="action-icon">♡</span>
              <span className="action-text">
                <strong>Visit the Guidance Desk</strong>
                <small>Talk through a question or concern.</small>
              </span>
              <span className="action-arrow">↗</span>
            </button>
          </div>
          <p className="reassurance">
            <span>✳</span> Not sure where to start? The Guidance Desk is always open to
            you.
          </p>
        </section>
      ) : (
        <section className="active-section">
          <div className="section-heading section-heading-row">
            <div>
              <div className="eyebrow">YOUR SUPPORT</div>
              <h2>Active requests</h2>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/student/cases")}
            >
              View all <span>→</span>
            </button>
          </div>

          <div
            className={`dashboard-case-list ${activeCount === 2 ? "two-cases" : ""}`}
          >
            {studentActiveCases.map((item) => (
              <CaseCard
                key={item.id}
                supportCase={item}
                onViewDetails={(id) => navigate(`/student/cases/${id}`)}
                onCloseCase={setCaseToClose}
                compact
              />
            ))}
            {activeCount < 2 && (
              <button
                type="button"
                className="add-request-card"
                onClick={() => setRequestModalOpen(true)}
              >
                <span>＋</span>
                <strong>Make another request</strong>
                <small>
                  {2 - activeCount} request slot{2 - activeCount === 1 ? "" : "s"}{" "}
                  available
                </small>
              </button>
            )}
          </div>

          <button
            type="button"
            className="desk-callout"
            onClick={() => navigate("/student/guidance")}
          >
            <span className="desk-callout-icon">♡</span>
            <span>
              <strong>Need a quick conversation?</strong>
              <small>
                The Guidance Desk is separate from your cases and always available.
              </small>
            </span>
            <span className="action-arrow">↗</span>
          </button>
        </section>
      )}

      <footer className="app-footer">One step at a time. We&apos;re glad you&apos;re here.</footer>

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
              className="button button-outline button-small"
              onClick={() => setCaseToClose(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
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
