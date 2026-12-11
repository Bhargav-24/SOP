import CaseCard from "../components/CaseCard";
import type { SupportCase } from "../types";

type DashboardPageProps = {
  activeCases: SupportCase[];
  onCreate: () => void;
  onGuidance: () => void;
  onCases: () => void;
  onOpenCase: (item: SupportCase) => void;
  onResolve: (id: number) => void;
  onPreviewAccept: (id: number) => void;
};

export default function DashboardPage({
  activeCases,
  onCreate,
  onGuidance,
  onCases,
  onOpenCase,
  onResolve,
  onPreviewAccept,
}: DashboardPageProps) {
  return (
    <div className="content-wrap">
      <div className="page-topline">
        <span>STUDENT SPACE</span>
        <span className="secure-label"><span /> Preview data only</span>
      </div>
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="eyebrow">A GOOD PLACE TO BEGIN</div>
          <h1>We're here for you.</h1>
          <p>Whatever is on your mind, you can take things one step at a time.</p>
        </div>
        <div className="welcome-doodle" aria-hidden="true">
          <span className="doodle-circle">✦</span><span className="doodle-line" />
          <span className="doodle-heart">♡</span>
        </div>
      </section>

      <div className="case-counter">
        <div><strong>{activeCases.length} <span>/ 2</span></strong><small>active requests</small></div>
        <span className="counter-divider" />
        <p>
          {activeCases.length === 2
            ? "You've reached the limit of 2 active cases. Close one to make a new request."
            : "You can have up to two active support requests at a time."}
        </p>
      </div>

      {/* Keep the first-request actions prominent until the student has an active case. */}
      {activeCases.length === 0 ? (
        <section className="start-section">
          <div className="section-heading">
            <div><div className="eyebrow">HOW CAN WE HELP?</div><h2>Choose what feels right.</h2></div>
          </div>
          <div className="action-grid">
            <button className="action-card request-action" onClick={onCreate}>
              <span className="action-icon">＋</span>
              <span className="action-text"><strong>Make a request</strong><small>Get continued, one-to-one support.</small></span>
              <span className="action-arrow">↗</span>
            </button>
            <button className="action-card guidance-action" onClick={onGuidance}>
              <span className="action-icon">♡</span>
              <span className="action-text"><strong>Visit the Guidance Desk</strong><small>Talk through a question or concern.</small></span>
              <span className="action-arrow">↗</span>
            </button>
          </div>
          <p className="reassurance"><span>✳</span> Not sure where to start? The Guidance Desk is always open to you.</p>
        </section>
      ) : (
        <section className="active-section">
          <div className="section-heading section-heading-row">
            <div><div className="eyebrow">YOUR SUPPORT</div><h2>Active requests</h2></div>
            <button className="text-button" onClick={onCases}>View all <span>→</span></button>
          </div>
          <div className={`dashboard-case-list ${activeCases.length === 2 ? "two-cases" : ""}`}>
            {activeCases.map((item) => (
              <CaseCard
                key={item.id}
                supportCase={item}
                onOpen={onOpenCase}
                onResolve={onResolve}
                onPreviewAccept={onPreviewAccept}
                compact
              />
            ))}
            {activeCases.length < 2 && (
              <button className="add-request-card" onClick={onCreate}>
                <span>＋</span><strong>Make another request</strong>
                <small>{2 - activeCases.length} request slot{activeCases.length === 0 ? "s" : ""} available</small>
              </button>
            )}
          </div>
          <button className="desk-callout" onClick={onGuidance}>
            <span className="desk-callout-icon">♡</span>
            <span><strong>Need a quick conversation?</strong><small>The Guidance Desk is separate from your cases and always available.</small></span>
            <span className="action-arrow">↗</span>
          </button>
        </section>
      )}
      <footer className="app-footer">One step at a time. We're glad you're here.</footer>
    </div>
  );
}
