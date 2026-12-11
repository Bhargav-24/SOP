import type { FormEvent } from "react";
import type { Message } from "../types";

type ChatPanelProps = {
  heading: string;
  subtitle: string;
  messages: Message[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  placeholder: string;
  emptyTitle: string;
  emptyText: string;
};

export default function ChatPanel({
  heading,
  subtitle,
  messages,
  value,
  onChange,
  onSubmit,
  placeholder,
  emptyTitle,
  emptyText,
}: ChatPanelProps) {
  return (
    <section className="chat-panel">
      <header className="chat-header">
        <span className="chat-avatar">♡</span>
        <span><strong>{heading}</strong><small>{subtitle}</small></span>
        <span className="online-indicator">Available</span>
      </header>
      <div className="chat-messages">
        {/* Own messages are styled separately so both sides of the conversation are clear. */}
        {messages.length === 0 ? (
          <div className="chat-empty">
            <span>✳</span><strong>{emptyTitle}</strong><p>{emptyText}</p>
          </div>
        ) : messages.map((message) => (
          <div
            className={`message-row ${message.author === "You" ? "message-own" : ""}`}
            key={message.id}
          >
            <div className="message-bubble">
              <small>{message.author} · {message.time}</small>
              <p>{message.text}</p>
            </div>
          </div>
        ))}
      </div>
      <form className="chat-compose" onSubmit={onSubmit}>
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
        />
        <button
          type="submit"
          className="send-button"
          disabled={!value.trim()}
          aria-label="Send message"
        >
          ↑
        </button>
      </form>
    </section>
  );
}
