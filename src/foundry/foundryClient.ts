/// <reference types="vite/client" />
/**
 * foundryClient.ts
 * ----------------------------------------------------------------------------
 * The ONE place the VoltMX Foundry Plain JS SDK is initialized.
 *
 * WHY A MODULE SINGLETON (and not a useEffect / component):
 * The Foundry docs are explicit that `appConfig` and `sdk.init()` must live in
 * GLOBAL scope — never inside a function or custom method. In a React app the
 * closest correct equivalent is module scope: this file runs once when first
 * imported, before/around your component tree, and the client persists for the
 * app lifetime. Do NOT move `new voltmx.sdk()` or `.init()` inside a component,
 * hook, or event handler.
 *
 * The SDK is loaded from the vendored `voltmx-sdk.js` file shipped in
 * voltmx-plainJS-sdk.zip (there is no npm package). It attaches a global
 * `voltmx` object to `window`. Load that script BEFORE this module runs — either
 * via a <script src="/foundry/voltmx-sdk.js"></script> tag in index.html, or by
 * dynamically injecting it (see ensureSdkScript below).
 * ----------------------------------------------------------------------------
 */

// voltmx is a plain-JS global injected by the vendored SDK script — no npm types
declare const voltmx: any;

// ---- Config: inject these at build time, do NOT hardcode secrets in source ----
const APP_KEY: string | undefined =
  (import.meta.env.VITE_VOLTMX_APP_KEY as string | undefined) ??
  (window as any).__VOLTMX_APP_KEY__;
const APP_SECRET: string | undefined =
  (import.meta.env.VITE_VOLTMX_APP_SECRET as string | undefined) ??
  (window as any).__VOLTMX_APP_SECRET__;
const SERVICE_URL: string | undefined =
  (import.meta.env.VITE_VOLTMX_SERVICE_URL as string | undefined) ??
  (window as any).__VOLTMX_SERVICE_URL__;

// The global SDK script URL (the vendored file from the SDK zip).
const SDK_SCRIPT_URL = "/foundry/voltmx-sdk.js";

let clientInstance: any = null;   // the voltmx.sdk() object once init succeeds
let initPromise: Promise<any> | null = null;   // de-dupes concurrent init calls

export interface FoundryError extends Error {
  code?: string | number;
  raw?: unknown;
}

/**
 * Dynamically ensure the global voltmx SDK script is loaded.
 * Skip this entirely if you include the <script> tag in index.html instead.
 */
function ensureSdkScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && (window as any).voltmx?.sdk) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load voltmx-sdk.js")));
      return;
    }
    const s = document.createElement("script");
    s.src = SDK_SCRIPT_URL;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load voltmx-sdk.js"));
    document.head.appendChild(s);
  });
}

/**
 * Initialize the Foundry client exactly once. Returns a Promise that resolves
 * with the client object. init() itself is callback-based in the SDK; we wrap
 * it in a Promise here so the rest of the React app can use async/await.
 *
 * NOTE: the SDK docs describe init() as a synchronous call that fetches and
 * caches config, but it still takes success/failure callbacks — we resolve on
 * the success callback to be safe across versions.
 */
export function initFoundry(): Promise<any> {
  if (initPromise) return initPromise;

  initPromise = ensureSdkScript().then(
    () =>
      new Promise((resolve, reject) => {
        if (!APP_KEY || !APP_SECRET || !SERVICE_URL) {
          reject(new Error("VoltMX config missing: set APP_KEY / APP_SECRET / SERVICE_URL"));
          return;
        }

        const client = new voltmx.sdk();

        // Disable browser response caching per Foundry docs.
        client.setGlobalRequestParam(
          "Pragma",
          "no-cache",
          client.globalRequestParamType.headers
        );

        client.init(
          APP_KEY,
          APP_SECRET,
          SERVICE_URL,
          function onInitSuccess() {
            clientInstance = client;
            resolve(client);
          },
          function onInitFailure(error: unknown) {
            initPromise = null; // allow retry
            reject(normalizeError(error));
          }
        );
      })
  );

  return initPromise;
}

/**
 * Get the already-initialized client. Throws if init hasn't completed — call
 * and await initFoundry() once at app startup before using service wrappers.
 */
export function getFoundryClient(): any {
  if (!clientInstance) {
    throw new Error("Foundry client not initialized. Await initFoundry() first.");
  }
  return clientInstance;
}

/** Normalize SDK error objects into real Error instances with code + raw. */
export function normalizeError(error: unknown): FoundryError {
  const raw = error as Record<string, any> | null | undefined;
  const code: string | number | undefined =
    raw?.errorCode ?? raw?.code ?? raw?.opStatus ?? undefined;
  const message: string =
    raw?.errorMessage ?? raw?.message ?? "VoltMX Foundry SDK error";
  const err = new Error(message) as FoundryError;
  err.code = code;
  err.raw = error;
  return err;
}
