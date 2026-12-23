import { useLocation, useNavigate } from "react-router-dom";
import type { Cart } from "../types/cart";

function formatCurrency(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  } catch {
    return `$${value}`;
  }
}

interface CartsNavigationState {
  carts?: Cart[];
}

function CartCard({ cart, onSelect }: { cart: Cart; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="w-full text-left bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-5 flex flex-col gap-3 hover:shadow-lg hover:border-purple-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-300"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base sm:text-lg font-bold text-gray-900">
          Cart #{cart.id}
        </h3>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
          User #{cart.userId ?? "—"}
        </span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
        <span>
          <span className="font-semibold text-gray-700">
            {cart.totalProducts ?? cart.products.length}
          </span>{" "}
          products
        </span>
        <span>
          <span className="font-semibold text-gray-700">
            {cart.totalQuantity ?? "—"}
          </span>{" "}
          items
        </span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-lg sm:text-xl font-extrabold text-purple-700">
          {formatCurrency(cart.discountedTotal)}
        </span>
        {cart.total !== null && cart.total !== cart.discountedTotal ? (
          <span className="text-xs sm:text-sm text-gray-400 line-through">
            {formatCurrency(cart.total)}
          </span>
        ) : null}
      </div>
    </button>
  );
}

export function CartsScreen() {
  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as CartsNavigationState | null;
  const hasNavigationData = Boolean(navState?.carts);
  const carts: Cart[] = navState?.carts ?? [];

  const handleSelectCart = (cart: Cart) => {
    navigate("/cart-details", { state: { cart } });
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-5xl">
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Carts
            </h1>
            {hasNavigationData ? (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {carts.length} {carts.length === 1 ? "cart" : "carts"} found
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
              No cart data to display. Please go back to Home and click Carts
              again.
            </p>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
            >
              Back to Home
            </button>
          </div>
        ) : carts.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-10 text-center text-gray-600">
            No carts available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {carts.map((cart, idx) => (
              <div
                key={cart.id ?? idx}
                className="cart-card-enter"
                // Each card slides in moving right-to-left (see the
                // `cart-card-enter` keyframes), and the cards themselves
                // cascade in that same right-to-left order — the last card
                // in the grid starts first (delay 0), the first card starts
                // last — so the whole list appears to load from right to
                // left, not just each card's own motion.
                style={{ animationDelay: `${(carts.length - 1 - idx) * 70}ms` }}
              >
                <CartCard cart={cart} onSelect={() => handleSelectCart(cart)} />
              </div>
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

export default CartsScreen;
