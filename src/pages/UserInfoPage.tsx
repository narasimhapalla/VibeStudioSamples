import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useIntegrationOperation } from "../foundry/useFoundry";
import { useAuth } from "../contexts/AuthContext";

/**
 * ⚠️ INTEGRATION SERVICE NAME / OPERATION — must exactly match (case-sensitive)
 * the Integration Service configured in the Foundry console for JalaApp1 that
 * returns the Google user-info payload (name, family_name, given_name,
 * picture, email). If the fetch fails with "Invalid Service/Operation Name",
 * update these two constants to match the Foundry console exactly.
 */
const USER_INFO_SERVICE_NAME = "GoogleRestAPI";
const USER_INFO_OPERATION_NAME = "userInfo";

interface UserInfoFields {
  name: string | null;
  family_name: string | null;
  given_name: string | null;
  picture: string | null;
  email: string | null;
}

/**
 * The raw integration service response shape can vary (flat object, or
 * wrapped under `data`/`response`/`body`). Normalize defensively so the form
 * still renders sensibly regardless of exact wrapping.
 */
function normalizeUserInfo(raw: any): UserInfoFields {
  const source = raw?.data ?? raw?.response ?? raw?.body ?? raw ?? {};
  return {
    name: source?.name ?? null,
    family_name: source?.family_name ?? null,
    given_name: source?.given_name ?? null,
    picture: source?.picture ?? null,
    email: source?.email ?? null,
  };
}

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="text-left">
      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value ?? ""}
        placeholder="—"
        disabled
        readOnly
        className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 disabled:cursor-default"
      />
    </div>
  );
}

export function UserInfoPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  console.log('auth token ',token)
  const { run, data, loading, error } = useIntegrationOperation(
    USER_INFO_SERVICE_NAME,
    USER_INFO_OPERATION_NAME
  );

  useEffect(() => {
    // Forward the token obtained from the Identity service login response as
    // the Authorization header so GoogleRestAPI can authenticate the call.
    const headers = token ? { Authorization: `Bearer ${token}` } : null;
    run({}, headers).catch(() => {
      // error state is already surfaced via the `error` value below
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const info = normalizeUserInfo(data);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-10">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              User Information
            </h1>
            <button
              onClick={() => navigate("/")}
              className="text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline"
            >
              ← Back to Home
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mb-4" />
              <p className="text-sm text-gray-500">Loading user information…</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error instanceof Error
                ? error.message
                : "Failed to load user information."}
            </div>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(e) => e.preventDefault()}
              aria-label="User information"
            >
              <div className="flex justify-center mb-2">
                {info.picture ? (
                  <img
                    src={info.picture}
                    alt={info.name ?? "User avatar"}
                    className="h-20 w-20 rounded-full object-cover border-4 border-white shadow-md"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-purple-100 flex items-center justify-center text-3xl border-4 border-white shadow-md">
                    👤
                  </div>
                )}
              </div>

              <ReadOnlyField label="Name" value={info.name} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <ReadOnlyField label="Given Name" value={info.given_name} />
                <ReadOnlyField label="Family Name" value={info.family_name} />
              </div>
              <ReadOnlyField label="Picture URL" value={info.picture} />
              <ReadOnlyField label="Email" value={info.email} />
            </form>
          )}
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

export default UserInfoPage;
