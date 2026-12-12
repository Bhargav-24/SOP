
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { resolveAssignedRole, useAuth } from "../../context/AuthContext";

const OAUTH_PENDING_KEY = "sscs_oauth_pending";

export default function LoginPage() {
  const {
    supabaseSession,
    isSigningIn,
    isSupabaseConfigured,
    error,
    clearError,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const navigate = useNavigate();

  const [localError, setLocalError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const displayedError = localError ?? error;

  // Navigate only after an explicit Google sign-in flow.
  useEffect(() => {
    const isOAuthPending =
      window.sessionStorage.getItem(OAUTH_PENDING_KEY) === "1";

    if (!isOAuthPending || !supabaseSession) return;

    window.sessionStorage.removeItem(OAUTH_PENDING_KEY);

    const assignedRole = resolveAssignedRole(supabaseSession);

    if (!assignedRole) {
      setLocalError(
        "Authentication succeeded, but no Student or Committee Member role is assigned to this college email account."
      );
      void signOut();
      return;
    }

    setSuccessNotice(
      `Authenticated as ${
        assignedRole === "committee" ? "Committee Member" : "Student"
      }. Redirecting to your workspace…`
    );

    navigate(assignedRole === "committee" ? "/committee" : "/student", {
      replace: true,
    });
  }, [supabaseSession, navigate, signOut]);

  // Start one Google flow; the database-derived JWT role chooses the workspace.
  async function handleGoogleSignIn() {
    setLocalError(null);
    setSuccessNotice(null);
    clearError();

    if (!isSupabaseConfigured) {
      setLocalError(
        "College Google authentication is not configured in frontend/.env."
      );
      return;
    }

    window.sessionStorage.setItem(OAUTH_PENDING_KEY, "1");

    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      window.sessionStorage.removeItem(OAUTH_PENDING_KEY);

      setLocalError(
        err instanceof Error
          ? err.message
          : "Could not start Google sign-in. Please try again."
      );
    }
  }

  return (
    <div className="login-page">
      <div className="login-topbar">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>

      <main className="login-main">
        <section className="login-card">
          {/* Brand */}
          <div className="login-brand">
            <div className="brand-badge brand-badge-lg">
              <ShieldCheck size={22} />
            </div>

            <div>
              <strong>Student Support Coordination System</strong>
              <span>CampusCare Portal</span>
            </div>
          </div>

          {/* Heading */}
          <div className="login-heading">
            <h1>Welcome back</h1>
            <p>
              Sign in with your authorized college Google account. Your student
              or committee workspace is selected automatically.
            </p>
          </div>

          {/* Access notice */}
          <div className="login-notice-box">
            <Lock size={15} />

            <span>
              <strong>Authorized College Accounts Only:</strong> Access is
              restricted to pre-registered university email addresses. Public
              sign-up is disabled.
            </span>
          </div>

          {/* Error message */}
          {displayedError && (
            <div className="alert-box alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{displayedError}</span>
            </div>
          )}

          {/* Success message */}
          {successNotice && (
            <div className="alert-box alert-success" role="status">
              <CheckCircle2 size={17} />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Single database-driven Google sign-in */}
          <div className="login-primary-action">
            <p className="login-helper-text">
              CampusCare reads your assigned role from the college account roster.
            </p>

            <div className="prototype-role-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handleGoogleSignIn()}
                disabled={isSigningIn}
              >
                <ShieldCheck size={16} />
                {isSigningIn ? "Connecting…" : "Continue with Google"}
              </button>
            </div>

            <p className="login-helper-text">
              Committee members and students use the same sign-in button.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
