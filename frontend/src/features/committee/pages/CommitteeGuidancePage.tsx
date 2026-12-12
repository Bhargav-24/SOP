import { useEffect, useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useSupport } from "../../../context/SupportContext";
import ChatThread from "../../../shared/components/ChatThread";
import PageHeader from "../../../shared/components/PageHeader";
import type { GuidanceMessage } from "../../../types/support";
import { formatDateTime, getInitials } from "../../../utils/formatters";

type GuidanceConversation = {
  email: string;
  studentName: string;
  latestMessage: GuidanceMessage;
  messages: GuidanceMessage[];
  unreadCount: number;
};

export default function CommitteeGuidancePage() {
  const {
    guidanceMessages,
    committeeProfile,
    sendGuidanceMessage,
  } = useSupport();
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [readMessageIds, setReadMessageIds] = useState<Set<string>>(
    () => new Set(),
  );

  const conversations = useMemo<GuidanceConversation[]>(() => {
    const grouped = new Map<string, GuidanceMessage[]>();
    for (const message of guidanceMessages) {
      const current = grouped.get(message.email) ?? [];
      current.push(message);
      grouped.set(message.email, current);
    }

    return [...grouped.entries()]
      .map(([email, messages]) => {
        const orderedMessages = [...messages].sort(
          (a, b) =>
            new Date(a.timestamp).getTime() -
            new Date(b.timestamp).getTime(),
        );
        const latestMessage =
          orderedMessages[orderedMessages.length - 1];
        const studentMessage = orderedMessages.find(
          (message) => message.senderRole === "student",
        );
        const unreadCount = orderedMessages.filter(
          (message) =>
            message.senderRole === "student" &&
            !readMessageIds.has(message.id),
        ).length;

        return {
          email,
          studentName:
            studentMessage?.senderName ??
            latestMessage.senderName ??
            email,
          latestMessage,
          messages: orderedMessages,
          unreadCount,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.latestMessage.timestamp).getTime() -
          new Date(a.latestMessage.timestamp).getTime(),
      );
  }, [guidanceMessages, readMessageIds]);

  useEffect(() => {
    if (
      conversations.length > 0 &&
      !conversations.some((conversation) => conversation.email === selectedEmail)
    ) {
      setSelectedEmail(conversations[0].email);
    }
  }, [conversations, selectedEmail]);

  const selectedConversation =
    conversations.find((conversation) => conversation.email === selectedEmail) ??
    conversations[0];

  function selectConversation(email: string) {
    setSelectedEmail(email);
    const conversation = conversations.find(
      (item) => item.email === email,
    );
    setReadMessageIds((current) => {
      const next = new Set(current);
      for (const message of conversation?.messages ?? []) {
        if (message.senderRole === "student") next.add(message.id);
      }
      return next;
    });
  }

  async function sendToSelectedConversation(text: string): Promise<boolean> {
    if (!selectedConversation) return false;
    const result = await sendGuidanceMessage(
      "committee",
      text,
      selectedConversation.email,
    );
    if (!result.ok) return false;

    setReadMessageIds((current) => {
      const next = new Set(current);
      for (const message of selectedConversation.messages) {
        if (message.senderRole === "student") next.add(message.id);
      }
      return next;
    });
    return true;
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
              <span>Live student conversations</span>
            </div>
            <MessageCircle size={18} />
          </div>

          <div className="guidance-thread-list">
            {conversations.length === 0 ? (
              <div className="guidance-inbox-empty">
                New student conversations will appear here.
              </div>
            ) : (
              conversations.map((conversation) => {
                const isSelected =
                  conversation.email === selectedConversation?.email;
                return (
                  <button
                    key={conversation.email}
                    type="button"
                    className={`guidance-thread-button ${
                      isSelected ? "guidance-thread-active" : ""
                    }`}
                    onClick={() => selectConversation(conversation.email)}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <span className="guidance-thread-avatar">
                      {getInitials(conversation.studentName)}
                    </span>
                    <span className="guidance-thread-copy">
                      <span className="guidance-thread-name">
                        <strong>{conversation.studentName}</strong>
                        {conversation.unreadCount > 0 && (
                          <span
                            className="guidance-unread"
                            aria-label={`${conversation.unreadCount} unread messages`}
                          >
                            {conversation.unreadCount}
                          </span>
                        )}
                      </span>
                      <span className="guidance-thread-preview">
                        {conversation.latestMessage.text}
                      </span>
                      <span className="guidance-thread-time">
                        {formatDateTime(conversation.latestMessage.timestamp)}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className="guidance-chat-column">
          {selectedConversation ? (
            <ChatThread
              heading={selectedConversation.studentName}
              subtitle={`Guidance Desk · ${selectedConversation.email}`}
              currentRole="committee"
              currentUserName={committeeProfile.fullName}
              messages={selectedConversation.messages}
              onSend={(text) => sendToSelectedConversation(text)}
              placeholder={`Reply to ${selectedConversation.studentName}...`}
              emptyTitle="No messages in this conversation"
              emptyDescription="Start the conversation with a supportive reply."
              allowAttachments={false}
              avatar={<MessageCircle size={18} />}
            />
          ) : (
            <div className="surface-card guidance-inbox-placeholder">
              Select a student conversation to begin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
