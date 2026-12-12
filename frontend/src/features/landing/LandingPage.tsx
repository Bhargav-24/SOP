import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { resolveAssignedRole, useAuth } from "../../context/AuthContext";
import Modal from "../../shared/components/Modal";
import GoogleSignInButton from "../auth/GoogleSignInButton";

export default function LandingPage() {
  const {
    authState,
    supabaseSession,
    isLoading,
    isSupabaseConfigured,
    isSigningIn,
    error,
    clearError,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading || !supabaseSession) return;
    const assignedRole = resolveAssignedRole(supabaseSession);
    if (!assignedRole) {
      setLocalError(
        "This Google account is not on the approved CampusCare college roster.",
      );
      void signOut();
    }
  }, [isLoading, supabaseSession, signOut]);

  if (isLoading) {
    return (
      <main className="app-loading" role="status">
        Checking your sign-in…
      </main>
    );
  }

  if (authState.isAuthenticated && authState.role) {
    return (
      <Navigate
        to={authState.role === "committee" ? "/committee" : "/student"}
        replace
      />
    );
  }

  // Prefer an immediate button error, then fall back to errors returned by the auth provider.
  const signInError = localError ?? error;
  const isRosterDenial = signInError?.toLowerCase().includes("roster") ?? false;

  function dismissError() {
    setLocalError(null);
    clearError();
  }

  async function handleSignIn() {
    setLocalError(null);
    try {
      await signInWithGoogle();
    } catch (signInErr: unknown) {
      // OAuth may fail before redirecting, so surface that failure on the landing page.
      setLocalError(
        signInErr instanceof Error
          ? signInErr.message
          : "Google sign-in could not be started. Please try again.",
      );
    }
  }

  return (
    <div className="landing" id="top">
      <header className="landing-header">
        <a className="brand" href="#top">
          <span className="brand-mark">C</span>
          <span>CampusCare</span>
        </a>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#top">Home</a>
          <a href="#about">About Us</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> SUPPORT, WHEN YOU NEED IT</div>
          <h1>You don't have to figure it out <em>alone.</em></h1>
          <p>
            A friendly place to talk things through, find guidance, and get
            support from people who are here for you.
          </p>
          <GoogleSignInButton
            onClick={handleSignIn}
            disabled={!isSupabaseConfigured}
            loading={isSigningIn}
          />
          <div className="hero-footnote">
            <span className="avatar-stack"><i>S</i><i>C</i><i>+</i></span>
            Sign in securely with your Google account.
          </div>
          {!isSupabaseConfigured && (
            <p className="auth-feedback">
              Add the Supabase URL and publishable key to `frontend/.env` to
              enable Google sign-in.
            </p>
          )}
        </div>
        <div className="hero-art" aria-label="Illustration of student support">
          <div className="art-sun" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-note note-top"><span>✦</span> You can start small.</div>
          <div className="art-person">
            <div className="person-hair" />
            <div className="person-face" />
            <div className="person-body" />
            <div className="person-arm" />
          </div>
          <div className="art-chat">
            <span className="chat-spark">✳</span>
            <div>
              <strong>We're here to listen.</strong>
              <small>Whenever you're ready.</small>
            </div>
          </div>
          <div className="art-leaf leaf-one" />
          <div className="art-leaf leaf-two" />
          <div className="art-ground" />
        </div>
      </section>

      <section className="landing-about" id="about">
        <div className="about-mark">A little support can make a big difference.</div>
        <div>
          <div className="eyebrow">ABOUT CAMPUSCARE</div>
          <h2>Student support, made more human.</h2>
          <p>
            CampusCare connects students with a dedicated student committee.
            Ask a quick question through the Guidance Desk, or open a private
            support request when you need more continued help. You choose where
            to start.
          </p>
        </div>
      </section>

      <footer className="landing-footer">
        <a className="brand" href="#top"><span className="brand-mark">C</span>CampusCare</a>
        <span>Here for students, together.</span>
        <span>Need urgent help? Contact your local emergency services.</span>
      </footer>
      {signInError && (
        <Modal
          title={isRosterDenial ? "Use your college-associated email" : "Sign-in failed"}
          onClose={dismissError}
        >
          <p className="modal-intro" role="alert">
            {isRosterDenial
              ? "Please choose the Google account registered with your college and approved for CampusCare. If the wrong Google account opened, switch accounts and try again."
              : "We couldn't complete Google sign-in. Please try again. If the problem continues, contact your college support team."}
          </p>
          <button
            className="button button-primary button-wide"
            type="button"
            onClick={dismissError}
          >
            Got it
          </button>
        </Modal>
      )}
    </div>
  );
}
