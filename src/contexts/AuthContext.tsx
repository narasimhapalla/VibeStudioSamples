/**
 * AuthContext.tsx
 * ----------------------------------------------------------------------------
 * App-level authentication state backed by the Foundry Identity service.
 *
 * Wraps the generic `useFoundryAuth(providerName)` hook from
 * `src/foundry/useFoundry.tsx` (platform-generated — do not edit) with a
 * single shared Context so every route (Login, Home, ProtectedRoute) sees
 * the same "am I signed in" state instead of each owning its own copy.
 * ----------------------------------------------------------------------------
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useFoundryAuth, useFoundryStatus } from "../foundry/useFoundry";
import { getIdentityService, logout as sdkLogout } from "../foundry/foundryServices";

/**
 * ⚠️ IDENTITY PROVIDER NAME — must exactly match (case-sensitive) the Identity
 * Service name configured for this app ("JalaApp1") in the Foundry console.
 * Confirmed with the user as a Google OAuth identity service. If sign-in
 * fails with "Invalid Provider Name", update this value to match the
 * Foundry console exactly.
 */
const IDENTITY_PROVIDER = "OAuthLogin";

const STORAGE_KEY = "jalaapp1_auth_profile";

interface AuthContextValue {
  /** True once a sign-in call has returned a successful profile/session. */
  isAuthenticated: boolean;
  /** Raw response returned by the Identity service on successful login. */
  profile: any;
  /** True while a sign-in attempt is in flight. */
  loading: boolean;
  /** Set when the most recent sign-in attempt failed. Cleared on retry. */
  error: unknown | null;
  /** Trigger Google OAuth sign-in via the Foundry Identity service. */
  signIn: () => Promise<void>;
  /** Clear the local session (and best-effort notify the Identity service). */
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { ready } = useFoundryStatus();
  const { signIn: sdkSignIn } = useFoundryAuth(IDENTITY_PROVIDER);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown | null>(null);

  // Rehydrate a previous session on page load/refresh so the user isn't
  // bounced back to /login every time the SPA reloads.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const signIn = useCallback(async () => {
    if (!ready) {
      const err = new Error(
        "Still connecting to Foundry. Please wait a moment and try again."
      );
      setError(err);
      throw err;
    }

    setLoading(true);
    setError(null);
    try {
      // OAuth identity services (Google, etc.) are invoked with an EMPTY
      // options object via the Plain-JS SDK — the SDK itself opens the
      // provider's hosted sign-in (where the user enters their Google
      // username/password) and resolves once the redirect completes.
      const result = await sdkSignIn({});
      setProfile(result);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch (err) {
      setError(err);
      setProfile(null);
      localStorage.removeItem(STORAGE_KEY);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [ready, sdkSignIn]);

  const signOut = useCallback(async () => {
    try {
      const authClient = getIdentityService(IDENTITY_PROVIDER);
      await sdkLogout(authClient);
    } catch (err) {
      // Logout may not be implemented server-side for every provider —
      // always clear the local session regardless.
      console.warn("Foundry logout failed (clearing local session anyway):", err);
    } finally {
      setProfile(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(profile),
        profile,
        loading,
        error,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
