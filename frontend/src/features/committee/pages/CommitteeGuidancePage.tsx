import { Info, MessageCircleHeart } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ChatThread from "../../../shared/components/ChatThread";
import PageHeader from "../../../shared/components/PageHeader";

export default function CommitteeGuidancePage() {
  const { guidanceMessages, committeeProfile, sendGuidanceMessage } = useSupport();

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="INFORMAL STUDENT SUPPORT"
        title="Guidance Desk"
        description="Respond to students seeking informal guidance, category suggestions, or reassurance before deciding whether to submit a formal support case."
      />

      <div className="info-callout">
        <Info size={16} />
        <div>
          <strong>Separate Informal Channel</strong>
          <p>
            Guidance Desk messages are never converted automatically into formal cases.
            If a student needs structured support, recommend that they submit a formal
            case separately from their dashboard.
          </p>
        </div>
      </div>

      <ChatThread
        heading="Guidance Desk Channel"
        subtitle="Committee Coordinator View"
        currentRole="committee"
        currentUserName={committeeProfile.fullName}
        messages={guidanceMessages}
        onSend={(text) => sendGuidanceMessage("committee", text)}
        placeholder="Reply to the student with supportive guidance..."
        emptyTitle="No guidance desk messages yet"
        emptyDescription="When a student sends an informal question on the Guidance Desk, it will appear here."
        allowAttachments={false}
      />

      <div className="guidance-footer-note">
        <MessageCircleHeart size={15} />
        <span>
          Guidance Desk messages sync across Student and Committee interfaces via shared
          LocalStorage.
        </span>
      </div>
    </div>
  );
}
