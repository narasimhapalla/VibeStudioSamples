import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useFoundryStatus } from "../foundry/useFoundry";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.79-.07-1.54-.19-2.27H12v4.3h6.47c-.29 1.48-1.14 2.73-2.4 3.58v2.97h3.86c2.26-2.08 3.59-5.14 3.59-8.58z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-2.97c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.07C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.31c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.68H1.29C.47 8.3 0 10.1 0 12.03s.47 3.73 1.29 5.35l3.98-3.07z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.68l3.98 3.07C6.22 6.9 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { signIn, loading } = useAuth();
  const { ready, error: foundryError } = useFoundryStatus();
  const navigate = useNavigate();
  const [signInError, setSignInError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setSignInError(null);
    try {
      await signIn();
      // Success — leave the login screen and go to the home screen.
      navigate("/", { replace: true });
      console.log('token from auth ',localStorage.getItem('TOKEN_STORAGE_KEY'))
    } catch (err) {
      // Failure — stay on the login screen and surface the error.
      // Log the full raw SDK error (code + raw payload) to the console so it
      // can be inspected via DevTools — the on-screen message is often
      // truncated to just `errorMessage`.
      // eslint-disable-next-line no-console
      console.error("Foundry sign-in failed:", err);
      const code = (err as { code?: string | number })?.code;
      const baseMessage =
        err instanceof Error ? err.message : "Sign-in failed. Please try again.";
      setSignInError(code ? `${baseMessage} (code: ${code})` : baseMessage);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-md">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-10 text-center">
          <div className="flex justify-center mb-6">
            <span className="text-5xl" role="img" aria-label="lock">
              🔐
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 mb-2">
            Welcome to JalaApp1
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Sign in with your Google account to continue
          </p>

          {!ready && !foundryError && (
            <p className="text-xs text-gray-400 mb-4">Connecting to Foundry…</p>
          )}

          {foundryError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 text-left">
              Unable to reach Foundry. Please refresh and try again.
            </div>
          ) : null}

          {signInError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4 text-left">
              {signInError}
            </div>
          ) : null}

          <button
            onClick={handleSignIn}
            disabled={!ready || loading}
            className="w-full inline-flex items-center justify-center gap-3 rounded-lg bg-white border border-gray-300 px-6 py-3 text-sm sm:text-base font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-purple-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GoogleIcon />
            {loading ? "Signing in…" : "Sign in with Google"}
          </button>
        </div>

        <div className="flex justify-center mt-6">
          <p className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-md shadow-lg border-l-4 border-purple-light animate-pulse">
            <span className="icon-gradient-purple">✨ Built by HCL Mosaic Vibe Studio</span>
          </p>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
