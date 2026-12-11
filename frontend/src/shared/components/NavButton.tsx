type NavButtonProps = {
  active: boolean;
  label: string;
  mark: string;
  count?: number;
  onClick: () => void;
};

export default function NavButton({
  active,
  label,
  mark,
  count,
  onClick,
}: NavButtonProps) {
  return (
    <button
      className={`nav-button ${active ? "nav-active" : ""}`}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
    >
      <span className="nav-mark" aria-hidden="true">{mark}</span>
      {label}
      {/* Hide zero counts so the navigation stays uncluttered when there are no cases. */}
      {count !== undefined && count > 0 && <span className="nav-count">{count}</span>}
    </button>
  );
}
