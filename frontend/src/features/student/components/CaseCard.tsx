import type { SupportCase } from "../types";

type CaseCardProps = {
  supportCase: SupportCase;
  onOpen: (item: SupportCase) => void;
  onResolve: (id: number) => void;
  onPreviewAccept?: (id: number) => void;
  compact?: boolean;
};

export default function CaseCard({
  supportCase,
  onOpen,
  onResolve,
  onPreviewAccept,
  compact = false,
}: CaseCardProps) {
  // The accepted status controls both the chat affordance and committee contact details.
  const accepted = supportCase.status === "In progress";

  return (
    <article className={`case-card ${compact ? "case-card-compact" : ""}`}>
      <div className="case-card-head">
        <span className="case-number">CASE {supportCase.caseNumber}</span>
        <span className={`status-pill ${accepted ? "status-progress" : "status-waiting"}`}>
          <i />{supportCase.status}
        </span>
      </div>
      <p className="case-description">{supportCase.description}</p>
      <div className="case-tags">
        {supportCase.tags.map((tag) => <span className="case-tag" key={tag}>{tag}</span>)}
        {supportCase.emergency && <span className="case-tag case-tag-urgent">Emergency</span>}
      </div>
      <div className="case-meta">
        {accepted
          ? <>Your committee contact: <strong>{supportCase.assignedMember ?? "Committee member"}</strong></>
          : <span className="waiting-message">Your case will be opened soon. The case chat is locked until then.</span>}
      </div>
      {supportCase.attachments.length > 0 && (
        <p className="attachment-summary">
          {supportCase.attachments.length} supporting file{supportCase.attachments.length === 1 ? "" : "s"} selected in preview
        </p>
      )}
      <div className="case-card-actions">
        <button
          className="button button-soft"
          onClick={() => onOpen(supportCase)}
          aria-disabled={!accepted}
        >
          {accepted ? "Open conversation" : "Chat locked"}
        </button>
        {!accepted && onPreviewAccept && (
          <button
            className="preview-accept"
            onClick={() => onPreviewAccept(supportCase.id)}
          >
            Preview acceptance
          </button>
        )}
        <button className="resolve-button" onClick={() => onResolve(supportCase.id)}>
          Close case
        </button>
      </div>
    </article>
  );
}
