import type { ReactNode } from "react";

type EmptyStateProps = {
  icon?: ReactNode;
  symbol?: ReactNode;
  title: string;
  description?: string;
  text?: string;
  actionLabel?: string;
  action?: string;
  onAction?: () => void;
};

export default function EmptyState({
  icon,
  symbol,
  title,
  description,
  text,
  actionLabel,
  action,
  onAction,
}: EmptyStateProps) {
  return (
    <section className="empty-state">
      <span className="empty-symbol" aria-hidden="true">
        {icon ?? symbol}
      </span>
      <h2>{title}</h2>
      <p>{description ?? text}</p>
      {(actionLabel ?? action) && onAction && (
        <button className="button button-primary" type="button" onClick={onAction}>
          {actionLabel ?? action} <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
