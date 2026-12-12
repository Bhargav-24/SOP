import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2, Info, MessageCircleHeart } from "lucide-react";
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
        eyebrow="INFORMAL SUPPORT CHANNEL"
        title="Guidance Desk"
        description="Speak directly with a real student support committee member for general questions, guidance, or help choosing case categories."
        actions={
          studentActiveCases.length < 2 ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setRequestOpen(true)}
            >
              <FilePlus2 size={16} />
              Create Formal Case
            </button>
          ) : undefined
        }
      />

      <div className="info-callout">
        <Info size={16} />
        <div>
          <strong>Real Committee Support — Separate from Formal Cases</strong>
          <p>
            The Guidance Desk is staffed by real student committee members (not an AI or
            automated chatbot). Conversations here never create a formal support case
            automatically; if structured support is recommended, you can submit a formal
            request separately.
          </p>
        </div>
      </div>

      <ChatThread
        heading="Guidance Desk Conversation"
        subtitle="Informal support · Student Committee"
        currentRole="student"
        currentUserName={studentProfile.fullName}
        messages={guidanceMessages}
        onSend={(text) => sendGuidanceMessage("student", text)}
        placeholder="Ask a question, discuss a concern, or ask which tags fit your situation..."
        emptyTitle="Welcome to the Guidance Desk"
        emptyDescription="Send a message whenever you're ready. A real committee member will reply here without opening a formal case."
        allowAttachments={false}
      />

      <div className="guidance-footer-note">
        <MessageCircleHeart size={15} />
        <span>
          Messages in this prototype sync across Student and Committee Guidance Desk
          views via shared LocalStorage.
        </span>
      </div>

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
