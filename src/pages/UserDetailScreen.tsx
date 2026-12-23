import { useLocation, useNavigate } from "react-router-dom";
import type { User } from "../types/user";

interface UserDetailNavigationState {
  user?: User;
}

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div className="text-left">
      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value === null || value === undefined ? "" : String(value)}
        placeholder="—"
        disabled
        readOnly
        className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 disabled:cursor-default"
      />
    </div>
  );
}

export function UserDetailScreen() {
  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as UserDetailNavigationState | null;
  const user = navState?.user ?? null;

  const fullName =
    [user?.firstName, user?.middleName, user?.lastName]
      .filter(Boolean)
      .join(" ") || null;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-10">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              User Detail
            </h1>
            <button
              onClick={() => navigate(-1)}
              className="text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline shrink-0"
            >
              ← Back to Users
            </button>
          </div>

          {!user ? (
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-purple-100 p-10 text-center">
              <p className="text-gray-600 mb-4">
                No user data to display. Please go back to the Users list and
                select a user again.
              </p>
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-col items-center mb-6">
                <div className="h-16 w-16 rounded-full bg-purple-100 flex items-center justify-center text-3xl border-4 border-white shadow-md mb-3">
                  👤
                </div>
                <p className="text-lg font-bold text-gray-900">
                  {fullName ?? user.username ?? "Unknown user"}
                </p>
                {user.username ? (
                  <p className="text-sm text-purple-600">@{user.username}</p>
                ) : null}
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <ReadOnlyField label="ID" value={user.id} />
                  <ReadOnlyField label="Username" value={user.username} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <ReadOnlyField label="First Name" value={user.firstName} />
                  <ReadOnlyField label="Middle Name" value={user.middleName} />
                  <ReadOnlyField label="Last Name" value={user.lastName} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <ReadOnlyField label="Email" value={user.email} />
                  <ReadOnlyField label="Phone" value={user.phone} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <ReadOnlyField label="Gender" value={user.gender} />
                  <ReadOnlyField label="Birth Date" value={user.birthDate} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <ReadOnlyField label="Age" value={user.age} />
                  <ReadOnlyField
                    label="Weight (kg)"
                    value={user.weight}
                  />
                </div>
              </div>
            </div>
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

export default UserDetailScreen;
