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

function roleFromValue(value: unknown): UserRole | null {
  return value === "student" || value === "committee" ? value : null;
}

function appMetadataFromAccessToken(accessToken: string): {
  role?: unknown;
  name?: unknown;
} {
  try {
    const encodedPayload = accessToken.split(".")[1];
    if (!encodedPayload) return {};

    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as {
      app_metadata?: { role?: unknown; name?: unknown };
    };

    return payload.app_metadata ?? {};
  } catch {
    return {};
  }
}

/**
 * Retrieves the role assigned by the database-backed Custom Access Token hook.
 * User metadata remains a fallback for projects that set app_metadata directly.
 */
export function resolveAssignedRole(session: Session | null): UserRole | null {
  if (!session?.user) return null;

  const accessTokenMetadata = appMetadataFromAccessToken(session.access_token);
  const accessTokenRole = roleFromValue(accessTokenMetadata.role);
  if (accessTokenRole) return accessTokenRole;

  return (
    roleFromValue(session.user.app_metadata?.role) ??
    roleFromValue(session.user.user_metadata?.role)
  );
}

export function resolveRosterName(session: Session | null): string | null {
  if (!session?.user) return null;

  const accessTokenMetadata = appMetadataFromAccessToken(session.access_token);
  const accessTokenName =
    typeof accessTokenMetadata.name === "string"
      ? accessTokenMetadata.name.trim()
      : "";
  if (accessTokenName) return accessTokenName;

  const userMetadataName =
    typeof session.user.app_metadata?.name === "string"
      ? session.user.app_metadata.name.trim()
      : "";
  return userMetadataName || null;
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
        name: resolveRosterName(supabaseSession),
        provider: "supabase-google",
      };
    }
    return {
      isAuthenticated: false,
      role: null,
      email: null,
      name: null,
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
