import { useLocation, useNavigate } from "react-router-dom";
import type { User } from "../types/user";

interface UsersNavigationState {
  users?: User[];
}

export function UsersScreen() {
  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as UsersNavigationState | null;
  const hasNavigationData = Boolean(navState?.users);
  const users: User[] = navState?.users ?? [];

  const handleSelectUser = (user: User) => {
    navigate("/user-detail", { state: { user } });
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Users
            </h1>
            {hasNavigationData ? (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {users.length} {users.length === 1 ? "user" : "users"} found
              </p>
            ) : null}
          </div>
          <button
            onClick={() => navigate("/")}
            className="text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline shrink-0"
          >
            ← Back to Home
          </button>
        </div>

        {!hasNavigationData ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-10 text-center">
            <p className="text-gray-600 mb-4">
              No user data to display. Please go back to Home and click Users
              again.
            </p>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
            >
              Back to Home
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-10 text-center text-gray-600">
            No users available.
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 divide-y divide-gray-100 overflow-hidden">
            {users.map((user, idx) => (
              <button
                key={user.id ?? idx}
                onClick={() => handleSelectUser(user)}
                className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-purple-50 focus:outline-none focus:bg-purple-50 transition-colors duration-150"
              >
                <span className="text-sm sm:text-base font-semibold text-purple-700 hover:text-purple-900 hover:underline">
                  {user.username ?? "Unknown user"}
                </span>
                <span className="text-xs sm:text-sm text-gray-400 shrink-0">
                  {[user.firstName, user.lastName].filter(Boolean).join(" ") ||
                    "—"}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-center mt-8">
          <p className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-md shadow-lg border-l-4 border-purple-light animate-pulse">
            <span className="icon-gradient-purple">✨ Built by HCL Mosaic Vibe Studio</span>
          </p>
        </div>
      </main>
    </div>
  );
}

export default UsersScreen;
