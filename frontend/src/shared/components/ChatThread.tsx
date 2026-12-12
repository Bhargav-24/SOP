import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  FileText,
  Image as ImageIcon,
  Lock,
  Paperclip,
  X,
} from "lucide-react";
import type { CaseAttachment, UserRole } from "../../types/support";
import { formatFileSize, formatTime } from "../../utils/formatters";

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
  onSend: (text: string, attachments: CaseAttachment[]) => void;
  placeholder: string;
  emptyTitle: string;
  emptyDescription: string;
  allowAttachments?: boolean;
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
  disabled = false,
  disabledMessage,
}: ChatThreadProps) {
  const [text, setText] = useState("");
  const [stagedAttachments, setStagedAttachments] = useState<CaseAttachment[]>([]);
  const [previewAttachment, setPreviewAttachment] = useState<CaseAttachment | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const baseAttachment: CaseAttachment = {
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        uploadedBy: currentRole,
        uploaderName: currentUserName,
        uploadedAt: new Date().toISOString(),
      };

      // Generate local preview URL for small images so users can inspect attachments cleanly.
      if (file.type.startsWith("image/") && file.size <= 1_500_000) {
        const reader = new FileReader();
        reader.onload = () => {
          setStagedAttachments((prev) => [
            ...prev,
            { ...baseAttachment, previewUrl: String(reader.result) },
          ]);
        };
        reader.readAsDataURL(file);
      } else {
        setStagedAttachments((prev) => [...prev, baseAttachment]);
      }
    });

    event.target.value = "";
  }

  function removeStagedAttachment(id: string) {
    setStagedAttachments((prev) => prev.filter((item) => item.id !== id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    if (!text.trim() && stagedAttachments.length === 0) return;
    onSend(text, stagedAttachments);
    setText("");
    setStagedAttachments([]);
  }

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <span className="chat-avatar">♡</span>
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
                    {formatTime(msg.timestamp)}
                  </small>
                  {msg.text && <p>{msg.text}</p>}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="chat-attachments-grid">
                      {msg.attachments.map((att) => (
                        <button
                          key={att.id}
                          type="button"
                          className="attachment-chip"
                          onClick={() => setPreviewAttachment(att)}
                        >
                          {att.type.startsWith("image/") ? (
                            <ImageIcon size={13} />
                          ) : (
                            <FileText size={13} />
                          )}
                          <span className="attachment-chip-name">{att.name}</span>
                          <small>{formatFileSize(att.size)}</small>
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
                  <small>({formatFileSize(att.size)})</small>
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
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
            />
            <button
              type="submit"
              className="send-button"
              disabled={!text.trim() && stagedAttachments.length === 0}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>
        </form>
      )}

      {previewAttachment && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewAttachment(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Attachment preview"
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setPreviewAttachment(null)}
              aria-label="Close attachment preview"
            >
              ×
            </button>
            <div className="modal-symbol">
              <FileText size={18} />
            </div>
            <h2>Attachment Preview</h2>
            <p className="modal-subtitle">{previewAttachment.name}</p>
            <div style={{ marginTop: 16 }}>
              {previewAttachment.previewUrl ? (
                <img
                  src={previewAttachment.previewUrl}
                  alt={previewAttachment.name}
                  className="attachment-preview-img"
                />
              ) : (
                <div className="attachment-meta-box">
                  <FileText size={26} />
                  <p>
                    <strong>{previewAttachment.name}</strong>
                  </p>
                  <span>
                    {previewAttachment.type} · {formatFileSize(previewAttachment.size)}
                  </span>
                  <small>
                    Uploaded by {previewAttachment.uploaderName} · Stored in frontend
                    prototype state (Supabase Storage bucket in production).
                  </small>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
