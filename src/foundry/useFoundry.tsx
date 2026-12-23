/**
 * useFoundry.tsx
 * ----------------------------------------------------------------------------
 * React integration layer. Two pieces:
 *   1. <FoundryProvider> — kicks off initFoundry() once and exposes ready state.
 *   2. hooks that call the promisified service wrappers.
 *
 * The SDK is initialized at MODULE scope (in foundryClient.ts). The provider
 * here only tracks the readiness of that one init — it does NOT re-initialize.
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
import { initFoundry } from "./foundryClient";
import {
  invokeIntegrationOperation,
  login as sdkLogin,
} from "./foundryServices";

interface FoundryContextValue {
  ready: boolean;
  error: unknown | null;
}

const FoundryContext = createContext<FoundryContextValue>({ ready: false, error: null });

export function FoundryProvider({ children }: { children?: ReactNode }): ReactNode {
  const [state, setState] = useState<FoundryContextValue>({ ready: false, error: null });

  useEffect(() => {
    let mounted = true;
    initFoundry()
      .then(() => { if (mounted) setState({ ready: true, error: null }); })
      .catch((err: unknown) => {
        if (mounted) setState({ ready: false, error: err });
      });
    return () => { mounted = false; };
  }, []);

  return (
    <FoundryContext.Provider value={state}>{children}</FoundryContext.Provider>
  );
}

/** Returns { ready, error } for the Foundry client init. */
export function useFoundryStatus(): FoundryContextValue {
  return useContext(FoundryContext);
}

/**
 * Hook to call an integration service operation with loading/error/data state.
 * Usage:
 *   const { run, data, loading, error } = useIntegrationOperation("Weather", "getForecast");
 *   run({ city: "Surat" });
 */
export function useIntegrationOperation(
  serviceName: string,
  operationName: string
): {
  run: (params?: Record<string, unknown>, headers?: Record<string, string> | null) => Promise<any>;
  data: any;
  loading: boolean;
  error: any;
} {
  const { ready } = useFoundryStatus();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const run = useCallback(
    async (params: Record<string, unknown> = {}, headers: Record<string, string> | null = null) => {
      if (!ready) {
        const e = new Error("Foundry not ready yet");
        setError(e);
        throw e;
      }
      setLoading(true);
      setError(null);
      try {
        const result = await invokeIntegrationOperation(serviceName, operationName, params, headers);
        setData(result);
        return result;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [ready, serviceName, operationName]
  );

  return { run, data, loading, error };
}

/** Simple auth hook wrapping login/logout. */
export function useFoundryAuth(providerName: string): {
  signIn: (credentialsOrOptions?: any) => Promise<any>;
  profile: any;
  error: any;
} {
  const [profile, setProfile] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  const signIn = useCallback(
    async (credentialsOrOptions: any = {}) => {
      setError(null);
      try {
        const res = await sdkLogin(providerName, credentialsOrOptions);
        setProfile(res);
        return res;
      } catch (err) {
        setError(err);
        throw err;
      }
    },
    [providerName]
  );

  return { signIn, profile, error };
}
