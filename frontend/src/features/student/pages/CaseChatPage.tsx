import { useState } from "react";
import type { FormEvent } from "react";
import ChatPanel from "../components/ChatPanel";
import PageHeader from "../../../shared/components/PageHeader";
import type { SupportCase } from "../types";

type CaseChatPageProps = {
  supportCase: SupportCase;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  onResolve: () => void;
};

export default function CaseChatPage({
  supportCase,
  value,
  onChange,
  onSubmit,
  onBack,
  onResolve,
}: CaseChatPageProps) {
  const [uploadedFile, setUploadedFile] = useState("");

  return (
    <div className="content-wrap chat-page">
      <button className="back-button" onClick={onBack}>← Back to My Cases</button>
      <PageHeader
        eyebrow={`CASE ${supportCase.caseNumber}`}
        title="Your case conversation"
        description={`Your committee contact: ${supportCase.assignedMember ?? "Committee member"}`}
      />
      <div className="reminder-note">
        <span>◷</span>
        <span><strong>A gentle reminder:</strong> Responding within 36 hours helps keep your case moving. This is only a reminder; your case won't close automatically.</span>
      </div>
      <ChatPanel
        heading={`Case ${supportCase.caseNumber}`}
        subtitle="Private conversation"
        messages={supportCase.messages}
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        placeholder="Write a message..."
        emptyTitle="Your conversation starts here"
        emptyText="Share any details that might help your committee contact support you."
      />
      <div className="case-chat-footer">
        <label className="upload-button">
          <span>＋</span> Attach a file
          {/* This picker is only shown inside an accepted case; it currently previews names, not uploads. */}
          <input
            type="file"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) setUploadedFile(file.name);
            }}
          />
        </label>
        <button className="resolve-button" onClick={onResolve}>Resolve this case</button>
      </div>
      {uploadedFile && <p className="selected-files">Selected for preview: {uploadedFile}</p>}
      <p className="preview-note">Preview only — chat and attachments are not saved or sent to the committee.</p>
    </div>
  );
}
