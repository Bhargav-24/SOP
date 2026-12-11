import { AuthProvider, useAuth } from "../features/auth/AuthProvider";
import LandingPage from "../features/landing/LandingPage";
import StudentWorkspace from "../features/student/StudentWorkspace";

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const {
    session,
    isLoading,
    isConfigured,
    isSigningIn,
    error,
    clearError,
    signInWithGoogle,
    signOut,
  } = useAuth();

  // Keep the public landing page and authenticated workspace behind one session gate.
  if (isLoading) {
    return (
      <main className="app-loading" role="status">
        Checking your sign-in…
      </main>
    );
  }

  if (!session) {
    return (
      <LandingPage
        isConfigured={isConfigured}
        isSigningIn={isSigningIn}
        error={error}
        onClearError={clearError}
        onSignIn={signInWithGoogle}
      />
    );
  }

  // Role-based selection is intentionally pending; authorized users currently see the student preview.
  return <StudentWorkspace user={session.user} onSignOut={signOut} />;
}
