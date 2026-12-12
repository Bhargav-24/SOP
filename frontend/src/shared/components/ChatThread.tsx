import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { FileText, Lock, Paperclip, X } from "lucide-react";
import {
  MESSAGE_MAX_LENGTH,
  type CaseAttachment,
  type UserRole,
} from "../../types/support";
import { caseFileService, MAX_CASE_FILE_SIZE } from "../../services/caseFileService";
import { formatDateTime, formatFileSize } from "../../utils/formatters";

export type ThreadMessage = {
  id: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  timestamp: string;
  attachments?: CaseAttachment[];
};

type ChatThreadProps = {
  heading: string;
  subtitle: string;
  currentRole: UserRole;
  currentUserName: string;
  messages: ThreadMessage[];
  onSend: (
    text: string,
    attachments: CaseAttachment[],
  ) => boolean | Promise<boolean>;
  placeholder: string;
  emptyTitle: string;
  emptyDescription: string;
  allowAttachments?: boolean;
  avatar?: ReactNode;
  disabled?: boolean;
  disabledMessage?: string;
};

export default function ChatThread({
  heading,
  subtitle,
  currentRole,
  currentUserName,
  messages,
  onSend,
  placeholder,
  emptyTitle,
  emptyDescription,
  allowAttachments = false,
  avatar,
  disabled = false,
  disabledMessage,
}: ChatThreadProps) {
  const [text, setText] = useState("");
  const [stagedAttachments, setStagedAttachments] = useState<CaseAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setAttachmentError(null);
    Array.from(files).forEach((file) => {
      if (file.size > MAX_CASE_FILE_SIZE) {
        setAttachmentError(
          `"${file.name}" is larger than the 5 MB attachment limit.`,
        );
        return;
      }

      const baseAttachment: CaseAttachment = {
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        uploadedBy: currentRole,
        uploaderName: currentUserName,
        uploadedAt: new Date().toISOString(),
        file,
      };
      setStagedAttachments((prev) => [...prev, baseAttachment]);
    });

    event.target.value = "";
  }

  function removeStagedAttachment(id: string) {
    setStagedAttachments((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    if (isSending || (!text.trim() && stagedAttachments.length === 0)) return;
    setIsSending(true);
    const sent = await onSend(text, stagedAttachments);
    setIsSending(false);
    if (!sent) return;
    setText("");
    setStagedAttachments([]);
    setAttachmentError(null);
  }

  async function handleDownload(attachment: CaseAttachment) {
    if (!attachment.path) {
      setAttachmentError("This attachment is not available for download.");
      return;
    }
    try {
      await caseFileService.download(attachment.path, attachment.name);
    } catch (error: unknown) {
      setAttachmentError(
        error instanceof Error ? error.message : "Could not download attachment.",
      );
    }
  }

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <span className="chat-avatar">{avatar ?? "♡"}</span>
        <span>
          <strong>{heading}</strong>
          <small>{subtitle}</small>
        </span>
        <span className={`online-indicator ${disabled ? "closed" : ""}`}>
          {disabled ? "Read-only" : "Available"}
        </span>
      </header>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <span>✳</span>
            <strong>{emptyTitle}</strong>
            <p>{emptyDescription}</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderRole === currentRole;
            return (
              <div
                key={msg.id}
                className={`message-row ${isOwn ? "message-own" : ""}`}
              >
                <div className="message-bubble">
                  <small>
                    {msg.senderName || (msg.senderRole === "committee" ? "Committee" : "You")} ·{" "}
                    {formatDateTime(msg.timestamp)}
                  </small>
                  {msg.text && <p>{msg.text}</p>}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="chat-attachments-grid">
                      {msg.attachments.map((att) => (
                        <button
                          key={att.id}
                          type="button"
                          className="attachment-chip"
                          onClick={() => void handleDownload(att)}
                          title={`Download ${att.name}`}
                        >
                          <FileText size={13} />
                          <span className="attachment-chip-name">{att.name}</span>
                          <small>
                            {typeof att.size === "number"
                              ? formatFileSize(att.size)
                              : "Stored file"}
                          </small>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {disabled ? (
        <div className="chat-disabled-footer">
          <Lock size={14} />
          <span>{disabledMessage ?? "This conversation has been closed."}</span>
        </div>
      ) : (
        <form className="chat-compose-wrap" onSubmit={handleSubmit}>
          {stagedAttachments.length > 0 && (
            <div className="staged-attachments">
              {stagedAttachments.map((att) => (
                <span key={att.id} className="staged-file-pill">
                  <FileText size={12} />
                  <span>{att.name}</span>
                  <small>
                    ({typeof att.size === "number"
                      ? formatFileSize(att.size)
                      : "Stored file"})
                  </small>
                  <button
                    type="button"
                    onClick={() => removeStagedAttachment(att.id)}
                    aria-label={`Remove ${att.name}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="chat-compose">
            {allowAttachments && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={handleFileSelect}
                />
                <button
                  type="button"
                  className="attach-icon-button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach supporting document"
                  aria-label="Attach supporting document"
                >
                  <Paperclip size={15} />
                </button>
              </>
            )}
            <input
              type="text"
              value={text}
              maxLength={MESSAGE_MAX_LENGTH}
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
            />
            <button
              type="submit"
              className="send-button"
              disabled={
                isSending ||
                (!text.trim() && stagedAttachments.length === 0)
              }
              aria-label="Send message"
            >
              ↑
            </button>
          </div>
          <div className="chat-compose-counter" aria-live="polite">
            {MESSAGE_MAX_LENGTH - text.length} characters left
          </div>
          {attachmentError && (
            <p className="attachment-error" role="alert">
              {attachmentError}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
