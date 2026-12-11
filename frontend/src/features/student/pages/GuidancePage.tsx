import type { FormEvent } from "react";
import ChatPanel from "../components/ChatPanel";
import PageHeader from "../../../shared/components/PageHeader";
import type { Message } from "../types";

type GuidancePageProps = {
  messages: Message[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function GuidancePage({
  messages,
  value,
  onChange,
  onSubmit,
}: GuidancePageProps) {
  return (
    <div className="content-wrap chat-page">
      <PageHeader
        eyebrow="INFORMAL SUPPORT"
        title="Guidance Desk"
        description="A real committee member is here to listen, answer questions, or help you think through your next step."
      />
      <div className="desk-note">
        <span>♡</span>
        <span><strong>A separate, informal space.</strong> This conversation won't create a formal case. If you need continued support, a committee member can help you decide what to do next.</span>
      </div>
      <ChatPanel
        heading="Your conversation"
        subtitle="Guidance Desk · committee support"
        messages={messages}
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        placeholder="Write a message to the Guidance Desk..."
        emptyTitle="Whenever you're ready"
        emptyText="Start with a question, a concern, or just what is on your mind."
      />
      <p className="preview-note">Preview only — messages are not sent to a committee member yet.</p>
    </div>
  );
}
