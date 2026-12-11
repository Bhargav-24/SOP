type EmptyStateProps = {
  symbol: string;
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
};

export default function EmptyState({
  symbol,
  title,
  text,
  action,
  onAction,
}: EmptyStateProps) {
  return (
    <section className="empty-state">
      <span className="empty-symbol">{symbol}</span>
      <h2>{title}</h2>
      <p>{text}</p>
      {/* An action is rendered only when its label and handler are both supplied. */}
      {action && onAction && (
        <button className="button button-primary" onClick={onAction}>
          {action} <span>→</span>
        </button>
      )}
    </section>
  );
}
