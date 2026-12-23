import { useLocation, useNavigate } from "react-router-dom";
import type { Cart, CartProduct } from "../types/cart";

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

function formatPercent(value: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${value}%`;
}

interface CartDetailsNavigationState {
  cart?: Cart;
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-purple-50 rounded-xl px-4 py-3 text-center">
      <div className="text-lg sm:text-xl font-extrabold text-purple-700">
        {value}
      </div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}

function CartProductRow({ product }: { product: CartProduct }) {
  return (
    <div className="flex items-center gap-4 py-4">
      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt={product.title ?? "Product"}
          className="h-14 w-14 rounded-lg object-cover border border-gray-100 shrink-0"
        />
      ) : (
        <div className="h-14 w-14 rounded-lg bg-gray-100 flex items-center justify-center text-xl shrink-0">
          📦
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm sm:text-base font-semibold text-gray-900 truncate">
          {product.title ?? "Untitled product"}
        </p>
        <p className="text-xs sm:text-sm text-gray-500">
          {formatCurrency(product.price)} × {product.quantity ?? "—"}
          {product.discountPercentage ? (
            <span className="text-green-600 font-medium">
              {" "}
              ({formatPercent(product.discountPercentage)} off)
            </span>
          ) : null}
        </p>
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm sm:text-base font-bold text-purple-700">
          {formatCurrency(product.discountedTotal)}
        </p>
        {product.total !== null && product.total !== product.discountedTotal ? (
          <p className="text-xs text-gray-400 line-through">
            {formatCurrency(product.total)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function CartDetailsScreen() {
  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as CartDetailsNavigationState | null;
  const cart = navState?.cart ?? null;

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-2xl">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 p-6 sm:p-10">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              {cart ? `Cart #${cart.id}` : "Cart Details"}
            </h1>
            <button
              onClick={() => navigate(-1)}
              className="text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline shrink-0"
            >
              ← Back to Carts
            </button>
          </div>

          {!cart ? (
            <div className="text-center p-6">
              <p className="text-gray-600 mb-4">
                No cart data to display. Please go back to the Carts list and
                select a cart again.
              </p>
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <StatTile label="User ID" value={String(cart.userId ?? "—")} />
                <StatTile
                  label="Total Products"
                  value={String(cart.totalProducts ?? cart.products.length)}
                />
                <StatTile
                  label="Total Quantity"
                  value={String(cart.totalQuantity ?? "—")}
                />
                <StatTile
                  label="Discounted Total"
                  value={formatCurrency(cart.discountedTotal)}
                />
              </div>

              {cart.total !== null && cart.total !== cart.discountedTotal ? (
                <p className="text-xs sm:text-sm text-gray-500 text-center mb-6">
                  Original total:{" "}
                  <span className="line-through">
                    {formatCurrency(cart.total)}
                  </span>
                </p>
              ) : null}

              <h2 className="text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">
                Products
              </h2>

              {cart.products.length === 0 ? (
                <div className="text-center text-gray-500 py-6">
                  No products in this cart.
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-[28rem] overflow-y-auto">
                  {cart.products.map((product, idx) => (
                    <CartProductRow key={product.id ?? idx} product={product} />
                  ))}
                </div>
              )}
            </>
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

export default CartDetailsScreen;
