type GoogleSignInButtonProps = {
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
};

export default function GoogleSignInButton({
  disabled = false,
  loading = false,
  onClick,
}: GoogleSignInButtonProps) {
  return (
    <button
      className="button button-google"
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
    >
      <span className="google-mark" aria-hidden="true">G</span>
      {loading ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}
