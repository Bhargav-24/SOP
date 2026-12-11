import EmptyState from "../../../shared/components/EmptyState";
import PageHeader from "../../../shared/components/PageHeader";
import type { SupportCase } from "../types";

export default function HistoryPage({ cases }: { cases: SupportCase[] }) {
  return (
    <div className="content-wrap">
      <PageHeader
        eyebrow="YOUR SUPPORT"
        title="Case History"
        description="Resolved cases stay here so you can look back on the support you received."
      />
      {cases.length === 0 ? (
        <EmptyState
          symbol="◷"
          title="Your history will appear here"
          text="Once a case is resolved, it will move into your history."
        />
      ) : (
        <div className="case-list">
          {cases.map((item) => (
            <article className="case-card history-card" key={item.id}>
              <div className="case-card-head">
                <span className="case-number">CASE {item.caseNumber}</span>
                <span className="status-pill status-resolved"><i />Resolved</span>
              </div>
              <p className="case-description">{item.description}</p>
              <div className="case-tags">
                {item.tags.map((tag) => <span className="case-tag" key={tag}>{tag}</span>)}
              </div>
              <div className="history-card-footer">
                <small>
                  Resolved {item.resolvedAt ? new Date(item.resolvedAt).toLocaleDateString() : ""}
                  {" · "}Retention is not simulated in preview
                </small>
                <button
                  className="button button-soft"
                  disabled
                  title="Archive downloads will be available after backend integration"
                >
                  Download archive
                </button>
              </div>
              <p className="download-note">ZIP archives will be available when connected to the backend.</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
