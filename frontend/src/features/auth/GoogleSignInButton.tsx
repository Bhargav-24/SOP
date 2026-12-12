type GoogleSignInButtonProps = {
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  onClick: () => void;
};

export default function GoogleSignInButton({
  disabled = false,
  loading = false,
  label = "Continue with College Google Account",
  onClick,
}: GoogleSignInButtonProps) {
  return (
    <button
      className="btn btn-google btn-full"
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
    >
      <span className="google-g-badge" aria-hidden="true">
        G
      </span>
      <span>{loading ? "Signing in…" : label}</span>
    </button>
  );
}
