import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useIntegrationOperation } from "../foundry/useFoundry";
import { normalizeProducts } from "../types/product";
import { normalizeUsers } from "../types/user";
import { normalizeCarts } from "../types/cart";
import { useEffect, useState } from "react";

/**
 * ⚠️ INTEGRATION SERVICE NAME / OPERATION — must exactly match (case-sensitive)
 * the Integration Service configured in the Foundry console for JalaApp1 that
 * returns the products collection. If the fetch fails with "Invalid
 * Service/Operation Name", update these two constants to match the Foundry
 * console exactly.
 */
const PRODUCTS_SERVICE_NAME = "JalaDummyJson";
const PRODUCTS_OPERATION_NAME = "getProducts";

/**
 * ⚠️ INTEGRATION SERVICE NAME / OPERATION for the Users collection — the
 * `JalaUsers` operation on the same `JalaDummyJson` Integration Service
 * (base URL https://dummyjson.com/), proxying GET /users.
 */
const USERS_SERVICE_NAME = "JalaDummyJson";
const USERS_OPERATION_NAME = "JalaUsers";

/**
 * ⚠️ INTEGRATION SERVICE NAME / OPERATION for the Carts collection — the
 * `carts` operation on the same `JalaDummyJson` Integration Service (base
 * URL https://dummyjson.com/), proxying GET /carts.
 */
const CARTS_SERVICE_NAME = "JalaDummyJson";
const CARTS_OPERATION_NAME = "carts";

function ButtonSpinner() {
  return (
    <span
      className="inline-block h-3.5 w-3.5 rounded-full border-2 border-purple-400 border-t-transparent animate-spin"
      aria-hidden="true"
    />
  );
}

export function HomePage() {
  const { profile, token, signOut } = useAuth();
  const navigate = useNavigate();

  const {
    run: runGetProducts,
    loading: productsLoading,
    error: productsError,
  } = useIntegrationOperation(PRODUCTS_SERVICE_NAME, PRODUCTS_OPERATION_NAME);

  const {
    run: runGetUsers,
    loading: usersLoading,
    error: usersError,
  } = useIntegrationOperation(USERS_SERVICE_NAME, USERS_OPERATION_NAME);

  const {
    run: runGetCarts,
    loading: cartsLoading,
    error: cartsError,
  } = useIntegrationOperation(CARTS_SERVICE_NAME, CARTS_OPERATION_NAME);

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

  const handleUsersClick = async () => {
    // Prevent duplicate calls from repeated clicks while a request is
    // already in flight.
    if (usersLoading) return;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : null;
      const result = await runGetUsers({}, headers);
      const users = normalizeUsers(result);
      // Only navigate to the Users Screen once the collection has been
      // successfully retrieved — never with invalid/partial data.
      navigate("/users", { state: { users } });
    } catch {
      // Failure is already captured in `usersError` and surfaced below;
      // stay on the Home screen so the user can retry.
    }
  };

  const handleCartsClick = async () => {
    // Prevent duplicate calls from repeated clicks while a request is
    // already in flight.
    if (cartsLoading) return;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : null;
      const result = await runGetCarts({}, headers);
      const carts = normalizeCarts(result);
      // Only navigate to the Carts Screen once the collection has been
      // successfully retrieved — never with invalid/partial data.
      navigate("/carts", { state: { carts } });
    } catch {
      // Failure is already captured in `cartsError` and surfaced below;
      // stay on the Home screen so the user can retry.
    }
  };

    const [animateHomeButton, setAnimateHomeButton] = useState(false);

  useEffect(() => {
    // Start animation after the screen mounts
    requestAnimationFrame(() => {
      setAnimateHomeButton(true);
    });
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-xl">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-8 sm:p-12 text-center">
          <p className="text-xs sm:text-sm text-gray-500 mb-6">
            {displayName ? `Signed in as ${displayName}` : "Signed in"}
          </p>

          {productsError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-4 py-3 rounded-lg mb-4 text-left flex items-center justify-between gap-3">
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

          {usersError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-4 py-3 rounded-lg mb-4 text-left flex items-center justify-between gap-3">
              <span>
                {usersError instanceof Error
                  ? usersError.message
                  : "Failed to load users."}
              </span>
              <button
                onClick={handleUsersClick}
                className="shrink-0 font-semibold underline hover:text-red-900 focus:outline-none"
              >
                Retry
              </button>
            </div>
          ) : null}

          {cartsError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-4 py-3 rounded-lg mb-4 text-left flex items-center justify-between gap-3">
              <span>
                {cartsError instanceof Error
                  ? cartsError.message
                  : "Failed to load carts."}
              </span>
              <button
                onClick={handleCartsClick}
                className="shrink-0 font-semibold underline hover:text-red-900 focus:outline-none"
              >
                Retry
              </button>
            </div>
          ) : null}

          <div className="flex flex-col items-stretch gap-3 max-w-xs mx-auto">
            <div className={animateHomeButton ? "home-button-enter" : ""} style={{ animationDelay: "0ms" }}>
              <button
                onClick={handleProductsClick}
                disabled={productsLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-purple-50 px-4 py-3 text-sm sm:text-base font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {productsLoading ? (
                  <>
                    <ButtonSpinner />
                    Loading…
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛒</span> Products
                  </>
                )}
              </button>
            </div>

            <div className={animateHomeButton ? "home-button-enter" : ""} style={{ animationDelay: "90ms" }}>
              <button
                onClick={handleUsersClick}
                disabled={usersLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-purple-50 px-4 py-3 text-sm sm:text-base font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {usersLoading ? (
                  <>
                    <ButtonSpinner />
                    Loading…
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">👥</span> Users
                  </>
                )}
              </button>
            </div>

            <div className={animateHomeButton ? "home-button-enter" : ""} style={{ animationDelay: "180ms" }}>
              <button
                onClick={handleCartsClick}
                disabled={cartsLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-purple-50 px-4 py-3 text-sm sm:text-base font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cartsLoading ? (
                  <>
                    <ButtonSpinner />
                    Loading…
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🧺</span> Carts
                  </>
                )}
              </button>
            </div>
            { false && (
            <button
              onClick={() => navigate("/user-info")}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-purple-50 px-4 py-3 text-sm sm:text-base font-semibold text-purple-700 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300"
            >
              <span aria-hidden="true">👤</span> User Info
            </button>
            )
            }

            <div className={animateHomeButton ? "home-button-enter" : ""} style={{ animationDelay: "270ms" }}>
              <button
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-purple-200 px-4 py-3 text-sm sm:text-base font-semibold text-purple-600 hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-300"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs sm:text-sm text-gray-400 mt-6">
          A simple app built with Vite, React &amp; Tailwind CSS.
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
