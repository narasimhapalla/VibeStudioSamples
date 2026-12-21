import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useIntegrationOperation } from "../foundry/useFoundry";
import { normalizeProducts } from "../types/product";

/**
 * ⚠️ INTEGRATION SERVICE NAME / OPERATION — must exactly match (case-sensitive)
 * the Integration Service configured in the Foundry console for JalaApp1 that
 * returns the products collection. If the fetch fails with "Invalid
 * Service/Operation Name", update these two constants to match the Foundry
 * console exactly.
 */
const PRODUCTS_SERVICE_NAME = "JalaDummyJson";
const PRODUCTS_OPERATION_NAME = "getProducts";

const GREETINGS = [
  { lang: "English", text: "Hello, World!" },
  { lang: "Spanish", text: "¡Hola, Mundo!" },
  { lang: "French", text: "Bonjour, le Monde!" },
  { lang: "German", text: "Hallo, Welt!" },
  { lang: "Japanese", text: "こんにちは、世界！" },
  { lang: "Hindi", text: "नमस्ते, दुनिया!" },
];

export function HomePage() {
  const { profile, token, signOut } = useAuth();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [clicks, setClicks] = useState(0);

  const {
    run: runGetProducts,
    loading: productsLoading,
    error: productsError,
  } = useIntegrationOperation(PRODUCTS_SERVICE_NAME, PRODUCTS_OPERATION_NAME);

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

  const handleProductsClick = async () => {
    // Prevent duplicate calls from repeated clicks while a request is
    // already in flight.
    if (productsLoading) return;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : null;
      const result = await runGetProducts({}, headers);
      const products = normalizeProducts(result);
      // Only navigate to the Products Screen once the collection has been
      // successfully retrieved — never with invalid/partial data.
      navigate("/products", { state: { products } });
    } catch {
      // Failure is already captured in `productsError` and surfaced below;
      // stay on the Home screen so the user can retry.
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-12 text-center">
          <div className="flex justify-between items-center mb-6 text-left">
            <span className="text-xs sm:text-sm text-gray-500">
              {displayName ? `Signed in as ${displayName}` : "Signed in"}
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={handleProductsClick}
                disabled={productsLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {productsLoading ? (
                  <>
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border-2 border-purple-400 border-t-transparent animate-spin"
                      aria-hidden="true"
                    />
                    Loading…
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛒</span> Products
                  </>
                )}
              </button>
              <button
                onClick={() => navigate("/user-info")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                <span aria-hidden="true">👤</span> User Info
              </button>
              <button
                onClick={handleSignOut}
                className="text-xs sm:text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline"
              >
                Sign out
              </button>
            </div>
          </div>

          {productsError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-4 py-3 rounded-lg mb-6 text-left flex items-center justify-between gap-3">
              <span>
                {productsError instanceof Error
                  ? productsError.message
                  : "Failed to load products."}
              </span>
              <button
                onClick={handleProductsClick}
                className="shrink-0 font-semibold underline hover:text-red-900 focus:outline-none"
              >
                Retry
              </button>
            </div>
          ) : null}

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
