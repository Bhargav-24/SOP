
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";

import { resolveAssignedRole, useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/support";

const OAUTH_PENDING_KEY = "sscs_oauth_pending";
const OAUTH_SELECTED_ROLE_KEY = "sscs_oauth_selected_role";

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

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const displayedError = localError ?? error;

  // Navigate only after an explicit Google sign-in flow.
  useEffect(() => {
    const isOAuthPending =
      window.sessionStorage.getItem(OAUTH_PENDING_KEY) === "1";

    if (!isOAuthPending || !supabaseSession) return;

    const pendingRole = window.sessionStorage.getItem(
      OAUTH_SELECTED_ROLE_KEY
    ) as UserRole | "" | null;

    window.sessionStorage.removeItem(OAUTH_PENDING_KEY);
    window.sessionStorage.removeItem(OAUTH_SELECTED_ROLE_KEY);

    const assignedRole = resolveAssignedRole(supabaseSession);

    if (!assignedRole) {
      setLocalError(
        "Authentication succeeded, but no Student or Committee Member role is assigned to this college email account."
      );
      void signOut();
      return;
    }

    if (pendingRole && pendingRole !== assignedRole) {
      const assignedLabel =
        assignedRole === "committee" ? "Committee Member" : "Student";

      const selectedLabel =
        pendingRole === "committee" ? "Committee Member" : "Student";

      setLocalError(
        `Access denied: this account is assigned the ${assignedLabel} role and is not authorized for ${selectedLabel} sign-in.`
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

  // Start Google authentication for the selected role.
  async function handleRoleSelect(role: UserRole) {
    setLocalError(null);
    setSuccessNotice(null);
    clearError();

    setSelectedRole(role);

    if (!isSupabaseConfigured) {
      setLocalError(
        "College Google authentication is not configured in frontend/.env."
      );
      return;
    }

    window.sessionStorage.setItem(OAUTH_PENDING_KEY, "1");
    window.sessionStorage.setItem(OAUTH_SELECTED_ROLE_KEY, role);

    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      window.sessionStorage.removeItem(OAUTH_PENDING_KEY);
      window.sessionStorage.removeItem(OAUTH_SELECTED_ROLE_KEY);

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
              Sign in with your authorized college Google account to access
              student support or committee coordination.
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

          {/* Role selection */}
          <div className="login-primary-action">
            <p className="login-helper-text">
              Select your role to continue using your authorized college
              Google account.
            </p>

            <div className="prototype-role-actions">
              <button
                type="button"
                className="btn btn-secondary"
                aria-pressed={selectedRole === "student"}
                onClick={() => void handleRoleSelect("student")}
                disabled={isSigningIn}
              >
                <GraduationCap size={16} />
                Sign in as Student
              </button>

              <button
                type="button"
                className="btn btn-outline"
                aria-pressed={selectedRole === "committee"}
                onClick={() => void handleRoleSelect("committee")}
                disabled={isSigningIn}
              >
                <Users size={16} />
                Sign in as Committee Member
              </button>
            </div>

            <p className="login-helper-text">
              Your access will be determined by the role assigned to your
              verified college account.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
