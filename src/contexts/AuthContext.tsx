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
import {
  getIdentityService,
  getProfile as sdkGetProfile,
  getBackendToken as sdkGetBackendToken,
  logout as sdkLogout,
} from "../foundry/foundryServices";

/**
 * ⚠️ IDENTITY PROVIDER NAME — must exactly match (case-sensitive) the Identity
 * Service name configured for this app ("JalaApp1") in the Foundry console.
 * Confirmed with the user as a Google OAuth identity service. If sign-in
 * fails with "Invalid Provider Name", update this value to match the
 * Foundry console exactly.
 */
const IDENTITY_PROVIDER = "OAuthLogin";

const STORAGE_KEY = "jalaapp1_auth_profile";
const TOKEN_STORAGE_KEY = "jalaapp1_auth_token";

/**
 * Logs the specific fields confirmed (via direct REST/Postman testing against
 * OAuthLogin) to be present on a successful login response: `profile`,
 * `claims_token`, `provider_token`, `provider_tokens`, and `refresh_token`.
 * Logged individually (not just the whole object) so each value is easy to
 * expand/inspect in the browser console.
 */
function logAuthResponseDetails(label: string, response: any): void {
  if (!response) {
    // eslint-disable-next-line no-console
    console.log(`${label}: (empty/undefined)`);
    return;
  }
  // eslint-disable-next-line no-console
  console.log(`${label} — full response:`, response);
  // eslint-disable-next-line no-console
  console.log(`${label} — profile:`, response.profile);
  // eslint-disable-next-line no-console
  console.log(`${label} — claims_token:`, response.claims_token);
  // eslint-disable-next-line no-console
  console.log(`${label} — provider_token:`, response.provider_token);
  // eslint-disable-next-line no-console
  console.log(`${label} — provider_tokens:`, response.provider_tokens);
  // eslint-disable-next-line no-console
  console.log(`${label} — refresh_token:`, response.refresh_token);
}

/**
 * The exact shape of the login response varies by identity provider. Try the
 * common token field names in order so downstream service calls (e.g. the
 * GoogleRestAPI integration service) can forward it as a Bearer token without
 * every caller needing to know the precise response shape.
 *
 * `provider_token` / `provider_tokens` are checked FIRST — for an OAuth
 * identity service these carry the actual third-party (Google) token, which
 * is what a REST integration service calling Google's own API needs (as
 * opposed to `claims_token`, which is Foundry's own internal session token).
 *
 * ⚠️ If the GoogleRestAPI call still comes back unauthorized, check the
 * `logAuthResponseDetails` console output and add/reorder the matching field
 * name here.
 */
function extractAuthToken(response: any): string | null {
  if (!response) return null;
  if (typeof response === "string") return response;

  // provider_tokens may be a map keyed by provider name, or a single string.
  const providerTokens = response.provider_tokens;
  let providerTokenFromMap: string | null = null;
  if (typeof providerTokens === "string") {
    providerTokenFromMap = providerTokens;
  } else if (providerTokens && typeof providerTokens === "object") {
    providerTokenFromMap =
      providerTokens[IDENTITY_PROVIDER] ??
      (Object.values(providerTokens)[0] as string | undefined) ??
      null;
  }

  return (
    response.provider_token ??
    providerTokenFromMap ??
    response.access_token ??
    response.accessToken ??
    response.claims_token?.value ??
    response.claimsToken?.value ??
    response.id_token ??
    response.idToken ??
    response.token ??
    response.backendToken ??
    null
  );
}

interface AuthContextValue {
  /** True once a sign-in call has returned a successful profile/session. */
  isAuthenticated: boolean;
  /** Raw response returned by the Identity service on successful login. */
  profile: any;
  /** Bearer token extracted from the login response (see extractAuthToken). */
  token: string | null;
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
  const [token, setToken] = useState<string | null>(null);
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
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (savedToken) {
      setToken(savedToken);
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
      logAuthResponseDetails("Foundry login response", result);

      // For this OAuth identity service, login()'s success callback fires
      // with no payload at all — there's nothing to extract from `result`.
      // The session/claims data has to be fetched explicitly afterwards.
      let sessionProfile: any = result;
      let resolvedToken: string | null = extractAuthToken(result);

      const authClient = getIdentityService(IDENTITY_PROVIDER);

      // getProfile(forceFromServer=true) fetches the actual session data —
      // for OAuth providers this is typically where the claims token (and
      // profile claims) actually live, since login() itself returns nothing.
      try {
        const profileResponse = await sdkGetProfile(authClient, true);
        logAuthResponseDetails("Foundry getProfile response", profileResponse);
        if (profileResponse) {
          sessionProfile = profileResponse;
          resolvedToken = resolvedToken ?? extractAuthToken(profileResponse);
        }
      } catch (profileErr) {
        console.warn("getProfile failed:", profileErr);
      }

      // getBackendToken as a last resort. Confirmed to resolve with no
      // payload for this OAuth provider, but harmless to keep trying in
      // case the identity service configuration changes later.
      if (!resolvedToken) {
        try {
          // forceFromServer MUST be true: with `false`, the SDK tries to
          // check the expiry (`.exp`) of a previously cached backend token
          // before deciding whether to re-fetch — but for an OAuth login
          // that internal cache is never populated, so it crashes reading
          // `.exp` off `undefined`. Forcing a server fetch skips that.
          const backendTokenResponse = await sdkGetBackendToken(authClient, true, {});
          // eslint-disable-next-line no-console
          console.log("Foundry getBackendToken response:", backendTokenResponse);
          resolvedToken = extractAuthToken(backendTokenResponse);
        } catch (tokenErr) {
          console.warn("getBackendToken failed:", tokenErr);
        }
      }

      // eslint-disable-next-line no-console
      console.log("Extracted token:", resolvedToken);

      setProfile(sessionProfile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionProfile));
      setToken(resolvedToken);
      if (resolvedToken) {
        localStorage.setItem(TOKEN_STORAGE_KEY, resolvedToken);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        console.warn(
          "No bearer token could be extracted from either getBackendToken or the login response. " +
            "Check the console.log output above for the actual response shape and update extractAuthToken() accordingly."
        );
      }
    } catch (err) {
      setError(err);
      setProfile(null);
      setToken(null);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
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
      setToken(null);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(profile),
        profile,
        token,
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
