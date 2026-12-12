import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../services/supabaseClient";
import type { AuthSessionState, UserRole } from "../types/support";

type GoogleSignInOptions = {
  loginHint?: string;
};

type AuthContextValue = {
  authState: AuthSessionState;
  supabaseSession: Session | null;
  isLoading: boolean;
  isSigningIn: boolean;
  isSupabaseConfigured: boolean;
  error: string | null;
  clearError: () => void;
  signInWithGoogle: (options?: GoogleSignInOptions) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(err: unknown): string {
  return err instanceof Error ? err.message : "An unexpected authentication error occurred.";
}

function getAuthRedirectError(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const err = searchParams.get("error") ?? hashParams.get("error");
  const description =
    searchParams.get("error_description") ?? hashParams.get("error_description");
  if (!err && !description) return null;
  return (
    description ??
    "Access denied. Please sign in with an authorized college Google account."
  );
}

function parseEmailList(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Retrieves the role assigned to an authenticated account without falling back to a hardcoded default.
 * Checks Supabase user/app metadata first, then optional environment role allowlists if configured.
 */
export function resolveAssignedRole(session: Session | null): UserRole | null {
  if (!session?.user) return null;

  const metaRole =
    session.user.app_metadata?.role ?? session.user.user_metadata?.role;
  if (metaRole === "student" || metaRole === "committee") {
    return metaRole;
  }

  const email = session.user.email?.trim().toLowerCase();
  if (!email) return null;

  const committeeEmails = parseEmailList(import.meta.env.VITE_COMMITTEE_EMAILS);
  if (committeeEmails.has(email)) return "committee";

  const studentEmails = parseEmailList(import.meta.env.VITE_STUDENT_EMAILS);
  if (studentEmails.has(email)) return "student";

  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const redirectError = getAuthRedirectError();
    if (redirectError) setError(redirectError);

    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSupabaseSession(nextSession);
      setIsLoading(false);
      if (nextSession) setError(null);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError;
        if (active) {
          setSupabaseSession(data.session);
          setIsLoading(false);
        }
      })
      .catch((sessionError: unknown) => {
        if (active) {
          setError(messageFromError(sessionError));
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signInWithGoogle(options?: GoogleSignInOptions) {
    if (!supabase) {
      throw new Error(
        "College Google authentication requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env.",
      );
    }
    setError(null);
    setIsSigningIn(true);
    try {
      const loginHint = options?.loginHint?.trim();
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: loginHint ? { login_hint: loginHint } : undefined,
        },
      });
      if (signInError) throw signInError;
    } catch (err: unknown) {
      setError(messageFromError(err));
      throw err;
    } finally {
      setIsSigningIn(false);
    }
  }

  async function signOut() {
    setError(null);
    if (supabase && supabaseSession) {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError(messageFromError(signOutError));
        throw signOutError;
      }
      setSupabaseSession(null);
    }
  }

  const authState: AuthSessionState = useMemo(() => {
    if (supabaseSession) {
      const assignedRole = resolveAssignedRole(supabaseSession);
      return {
        isAuthenticated: Boolean(assignedRole),
        role: assignedRole,
        email: supabaseSession.user.email ?? null,
        provider: "supabase-google",
      };
    }
    return {
      isAuthenticated: false,
      role: null,
      email: null,
      provider: null,
    };
  }, [supabaseSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      authState,
      supabaseSession,
      isLoading,
      isSigningIn,
      isSupabaseConfigured,
      error,
      clearError: () => setError(null),
      signInWithGoogle,
      signOut,
    }),
    [authState, supabaseSession, isLoading, isSigningIn, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider.");
  return ctx;
}
