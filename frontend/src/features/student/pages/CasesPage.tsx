import CaseCard from "../components/CaseCard";
import EmptyState from "../../../shared/components/EmptyState";
import PageHeader from "../../../shared/components/PageHeader";
import type { SupportCase } from "../types";

type CasesPageProps = {
  cases: SupportCase[];
  onCreate: () => void;
  onOpenCase: (item: SupportCase) => void;
  onResolve: (id: number) => void;
  onPreviewAccept: (id: number) => void;
};

export default function CasesPage({
  cases,
  onCreate,
  onOpenCase,
  onResolve,
  onPreviewAccept,
}: CasesPageProps) {
  return (
    <div className="content-wrap">
      <PageHeader
        eyebrow="YOUR SUPPORT"
        title="My Cases"
        description="Follow your requests and continue the conversation once a case is opened."
      />
      <div className="page-count">{cases.length} of 2 active requests</div>
      {cases.length === 0 ? (
        <EmptyState
          symbol="＋"
          title="No active requests"
          text="When you need more continued support, you can make a request here."
          action="Make a request"
          onAction={onCreate}
        />
      ) : (
        <div className="case-list">
          {cases.map((item) => (
            <CaseCard
              key={item.id}
              supportCase={item}
              onOpen={onOpenCase}
              onResolve={onResolve}
              onPreviewAccept={onPreviewAccept}
            />
          ))}
        </div>
      )}
      {cases.length === 2 && (
        <div className="limit-note">
          You've reached the limit of 2 active cases. Close one to make a new request.
        </div>
      )}
      <div className="always-there">
        <span>♡</span>
        <p><strong>The Guidance Desk is always there.</strong><br />Talk to a committee member without opening a formal case.</p>
        <span className="muted-arrow">→</span>
      </div>
    </div>
  );
}
