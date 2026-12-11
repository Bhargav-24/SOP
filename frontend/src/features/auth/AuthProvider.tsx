import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  isSigningIn: boolean;
  isConfigured: boolean;
  error: string | null;
  clearError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(error: unknown) {
  return error instanceof Error ? error.message : "An unexpected auth error occurred.";
}

function getAuthRedirectError() {
  // Supabase may return hook/OAuth failures in either the query string or URL fragment.
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const error =
    searchParams.get("error") ?? hashParams.get("error");
  const description =
    searchParams.get("error_description") ??
    hashParams.get("error_description");
  if (!error && !description) return null;

  return description ?? "Google sign-in was denied. Check that your account is on the approved roster.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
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
    // Supabase emits future auth changes and separately returns the initial persisted session.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setIsLoading(false);
        if (nextSession) setError(null);
      }
    });

    void supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError;
        if (active) {
          setSession(data.session);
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
      // Prevent late session reads from updating state after this provider unmounts.
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signInWithGoogle() {
    if (!supabase) {
      throw new Error(
        "Google sign-in needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env.",
      );
    }

    setError(null);
    setIsSigningIn(true);
    try {
      // The OAuth callback returns to this frontend origin after Supabase completes sign-in.
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (signInError) throw signInError;
    } catch (signInError: unknown) {
      setError(messageFromError(signInError));
      throw signInError;
    } finally {
      setIsSigningIn(false);
    }
  }

  async function signOut() {
    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }

    setError(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
    } catch (signOutError: unknown) {
      setError(messageFromError(signOutError));
      throw signOutError;
    }
  }

  const value = useMemo(
    () => ({
      session,
      isLoading,
      isSigningIn,
      isConfigured: isSupabaseConfigured,
      error,
      clearError: () => setError(null),
      signInWithGoogle,
      signOut,
    }),
    [session, isLoading, isSigningIn, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
