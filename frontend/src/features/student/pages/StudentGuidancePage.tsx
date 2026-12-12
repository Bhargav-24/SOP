import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2, MessageCircle } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ChatThread from "../../../shared/components/ChatThread";
import PageHeader from "../../../shared/components/PageHeader";
import RequestFormModal from "../components/RequestFormModal";

export default function StudentGuidancePage() {
  const {
    guidanceMessages,
    studentProfile,
    studentActiveCases,
    sendGuidanceMessage,
  } = useSupport();
  const navigate = useNavigate();
  const [requestOpen, setRequestOpen] = useState(false);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="INFORMAL SUPPORT"
        title="Guidance Desk"
        description="A real committee member is here to listen, answer questions, or help you think through your next step."
        actions={
          studentActiveCases.length < 2 ? (
            <button
              type="button"
              className="button button-outline button-small"
              onClick={() => setRequestOpen(true)}
            >
              <FilePlus2 size={15} />
              Make a request
            </button>
          ) : undefined
        }
      />

      <div className="desk-note">
        <MessageCircle size={18} aria-hidden="true" />
        <span>
          <strong>A separate, informal space.</strong> This conversation won&apos;t
          create a formal case. If you need continued support, a committee member can
          help you decide what to do next.
        </span>
      </div>

      <ChatThread
        heading="Your conversation"
        subtitle="Guidance Desk · committee support"
        currentRole="student"
        currentUserName={studentProfile.fullName}
        messages={guidanceMessages}
        onSend={async (text) => {
          const result = await sendGuidanceMessage("student", text);
          return result.ok;
        }}
        placeholder="Write a message to the Guidance Desk..."
        emptyTitle="Whenever you're ready"
        emptyDescription="Start with a question, a concern, or just what is on your mind."
        allowAttachments={false}
        avatar={<MessageCircle size={18} />}
      />

      <p className="preview-note">
        Messages sync across Student and Committee Guidance Desk views in this session.
      </p>

      {requestOpen && (
        <RequestFormModal
          onClose={() => setRequestOpen(false)}
          onOpenGuidance={() => setRequestOpen(false)}
          onSuccess={() => navigate("/student/cases")}
        />
      )}
    </div>
  );
}
