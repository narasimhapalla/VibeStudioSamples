import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const GREETINGS = [
  { lang: "English", text: "Hello, World!" },
  { lang: "Spanish", text: "¡Hola, Mundo!" },
  { lang: "French", text: "Bonjour, le Monde!" },
  { lang: "German", text: "Hallo, Welt!" },
  { lang: "Japanese", text: "こんにちは、世界！" },
  { lang: "Hindi", text: "नमस्ते, दुनिया!" },
];

export function HomePage() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [clicks, setClicks] = useState(0);

  const next = () => {
    setIndex((prev) => (prev + 1) % GREETINGS.length);
    setClicks((c) => c + 1);
  };

  const current = GREETINGS[index];

  const displayName: string | null =
    profile?.profile?.firstname ||
    profile?.profile?.userid ||
    profile?.profile?.email ||
    null;

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-12 text-center">
          <div className="flex justify-between items-center mb-6 text-left">
            <span className="text-xs sm:text-sm text-gray-500">
              {displayName ? `Signed in as ${displayName}` : "Signed in"}
            </span>
            <button
              onClick={handleSignOut}
              className="text-xs sm:text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline"
            >
              Sign out
            </button>
          </div>

          <div className="flex justify-center mb-6">
            <span className="animate-float text-5xl sm:text-6xl" role="img" aria-label="waving hand">
              👋
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 mb-2">
            {current.text}
          </h1>
          <p className="text-sm sm:text-base font-medium text-purple-600 mb-8">
            {current.lang}
          </p>

          <button
            onClick={next}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-md transition-all duration-200 hover:bg-purple-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-300 active:scale-95"
          >
            Say Hello in another language !
          </button>

          <p className="mt-6 text-xs sm:text-sm text-gray-500">
            Greeted {clicks} {clicks === 1 ? "time" : "times"}
          </p>
        </div>

        <p className="text-center text-xs sm:text-sm text-gray-400 mt-6">
          A simple Hello World app built with Vite, React &amp; Tailwind CSS.
        </p>

        <div className="flex justify-center mt-4">
          <p className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-md shadow-lg border-l-4 border-purple-light animate-pulse">
            <span className="icon-gradient-purple">✨ Built by HCL Mosaic Vibe Studio</span>
          </p>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
