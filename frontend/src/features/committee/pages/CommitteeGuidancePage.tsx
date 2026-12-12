import { useState } from "react";
import { MessageCircleHeart } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ChatThread, {
  type ThreadMessage,
} from "../../../shared/components/ChatThread";
import PageHeader from "../../../shared/components/PageHeader";

type StaticConversation = {
  id: string;
  studentName: string;
  studentInitials: string;
  subject: string;
  unread: number;
  messages: ThreadMessage[];
};

const STATIC_CONVERSATIONS: StaticConversation[] = [
  {
    id: "aarav",
    studentName: "Aarav Sharma",
    studentInitials: "AS",
    subject: "Feeling overwhelmed before exams",
    unread: 2,
    messages: [
      {
        id: "aarav-1",
        senderRole: "student",
        senderName: "Aarav Sharma",
        text: "Hi, I have been feeling overwhelmed with exams and I am not sure how to manage everything.",
        timestamp: "2026-12-12T09:18:00.000Z",
      },
      {
        id: "aarav-2",
        senderRole: "committee",
        senderName: "Committee",
        text: "That sounds stressful. Let us break it down into smaller tasks and focus on what needs attention first.",
        timestamp: "2026-12-12T09:26:00.000Z",
      },
      {
        id: "aarav-3",
        senderRole: "student",
        senderName: "Aarav Sharma",
        text: "Could you help me make a simple study plan?",
        timestamp: "2026-12-12T09:31:00.000Z",
      },
    ],
  },
  {
    id: "maya",
    studentName: "Maya Iyer",
    studentInitials: "MI",
    subject: "Question about a formal case",
    unread: 1,
    messages: [
      {
        id: "maya-1",
        senderRole: "student",
        senderName: "Maya Iyer",
        text: "I am not sure whether my situation needs a formal case or if I can ask here first.",
        timestamp: "2026-12-12T08:42:00.000Z",
      },
    ],
  },
  {
    id: "rohan",
    studentName: "Rohan Das",
    studentInitials: "RD",
    subject: "Request for study resources",
    unread: 0,
    messages: [
      {
        id: "rohan-1",
        senderRole: "student",
        senderName: "Rohan Das",
        text: "Could you suggest some resources for time management?",
        timestamp: "2026-12-11T16:10:00.000Z",
      },
      {
        id: "rohan-2",
        senderRole: "committee",
        senderName: "Committee",
        text: "Yes. I will share a simple weekly planning template with you.",
        timestamp: "2026-12-11T16:22:00.000Z",
      },
    ],
  },
];

export default function CommitteeGuidancePage() {
  const { committeeProfile } = useSupport();
  const [conversations, setConversations] = useState(STATIC_CONVERSATIONS);
  const [selectedConversationId, setSelectedConversationId] = useState(
    STATIC_CONVERSATIONS[0].id,
  );

  const selectedConversation =
    conversations.find((item) => item.id === selectedConversationId) ??
    conversations[0];

  function selectConversation(conversationId: string) {
    setSelectedConversationId(conversationId);
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, unread: 0 }
          : conversation,
      ),
    );
  }

  function sendToSelectedConversation(text: string) {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              messages: [
                ...conversation.messages,
                {
                  id: `committee-${Date.now()}`,
                  senderRole: "committee",
                  senderName: committeeProfile.fullName,
                  text: trimmedText,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : conversation,
      ),
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="INFORMAL STUDENT SUPPORT"
        title="Guidance Desk"
        description="Respond to students seeking informal guidance, category suggestions, or reassurance before deciding whether to submit a formal support case."
      />

      <div className="guidance-inbox-layout">
        <aside className="guidance-inbox" aria-label="Student guidance conversations">
          <div className="guidance-inbox-head">
            <div>
              <strong>Student Inbox</strong>
              <span>Static preview conversations</span>
            </div>
            <MessageCircleHeart size={18} />
          </div>

          <div className="guidance-thread-list">
            {conversations.map((conversation) => {
              const isSelected = conversation.id === selectedConversation.id;
              const latestMessage =
                conversation.messages[conversation.messages.length - 1];
              return (
                <button
                  key={conversation.id}
                  type="button"
                  className={`guidance-thread-button ${
                    isSelected ? "guidance-thread-active" : ""
                  }`}
                  onClick={() => selectConversation(conversation.id)}
                  aria-current={isSelected ? "true" : undefined}
                >
                  <span className="guidance-thread-avatar">
                    {conversation.studentInitials}
                  </span>
                  <span className="guidance-thread-copy">
                    <span className="guidance-thread-name">
                      <strong>{conversation.studentName}</strong>
                      {conversation.unread > 0 && (
                        <span
                          className="guidance-unread"
                          aria-label={`${conversation.unread} unread messages`}
                        >
                          {conversation.unread}
                        </span>
                      )}
                    </span>
                    <span className="guidance-thread-subject">
                      {conversation.subject}
                    </span>
                    <span className="guidance-thread-preview">
                      {latestMessage.text}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="guidance-chat-column">
          <ChatThread
            heading={selectedConversation.studentName}
            subtitle={`Guidance Desk · ${selectedConversation.subject}`}
            currentRole="committee"
            currentUserName={committeeProfile.fullName}
            messages={selectedConversation.messages}
            onSend={(text) => sendToSelectedConversation(text)}
            placeholder={`Reply to ${selectedConversation.studentName}...`}
            emptyTitle="No messages in this conversation"
            emptyDescription="Start the conversation with a supportive reply."
            allowAttachments={false}
          />
        </div>
      </div>
    </div>
  );
}
