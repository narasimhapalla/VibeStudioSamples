import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Product } from "../types/product";
import {
  filterProducts,
  getDistinctStatuses,
  parsePriceInput,
} from "../utils/productFilters";

function formatCurrency(price: number | null): string {
  if (price === null || price === undefined || Number.isNaN(price)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  } catch {
    return `$${price}`;
  }
}

function statusBadgeClasses(status: string | null): string {
  const normalized = (status ?? "").toLowerCase();
  if (normalized === "in stock") {
    return "bg-green-100 text-green-700 border border-green-200";
  }
  if (normalized === "low stock") {
    return "bg-orange-100 text-orange-700 border border-orange-200";
  }
  if (normalized === "out of stock") {
    return "bg-red-100 text-red-700 border border-red-200";
  }
  return "bg-gray-100 text-gray-600 border border-gray-200";
}

function ProductCard({ product }: { product: Product }) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-5 flex flex-col gap-3 hover:shadow-lg transition-shadow duration-200 products-home-enter">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
          {product.description ?? "Untitled product"}
        </h3>
        <span
          className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${statusBadgeClasses(
            product.availabilityStatus
          )}`}
        >
          {product.availabilityStatus ?? "Unknown"}
        </span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
        <span>
          <span className="font-semibold text-gray-700">Brand:</span>{" "}
          {product.brand ?? "—"}
        </span>
        <span>
          <span className="font-semibold text-gray-700">SKU:</span>{" "}
          {product.sku ?? "—"}
        </span>
        <span>
          <span className="font-semibold text-gray-700">Category:</span>{" "}
          {product.category ?? "—"}
        </span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-lg sm:text-xl font-extrabold text-purple-700">
          {formatCurrency(product.price)}
        </span>
        <div className="text-right text-xs sm:text-sm text-gray-500">
          <div>
            Stock:{" "}
            <span className="font-semibold text-gray-700">
              {product.stock ?? "—"}
            </span>
          </div>
          <div>
            Min. Order:{" "}
            <span className="font-semibold text-gray-700">
              {product.minimumOrderQuantity ?? "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProductsNavigationState {
  products?: Product[];
}

export function ProductsScreen() {

  const [animateProductCards, setAnimateProductCards] = useState(false);

  useEffect(() => {
    // Start animation after the screen mounts
    requestAnimationFrame(() => {
      setAnimateProductCards(true);
    });
  }, []);

  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as ProductsNavigationState | null;
  const hasNavigationData = Boolean(navState?.products);
  const products: Product[] = navState?.products ?? [];

  // --- Filter state -----------------------------------------------------
  const [status, setStatus] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");

  const statusOptions = useMemo(() => getDistinctStatuses(products), [products]);

  const minParsed = parsePriceInput(minPriceInput);
  const maxParsed = parsePriceInput(maxPriceInput);

  let priceValidationError: string | null = null;
  if (minParsed.invalid || maxParsed.invalid) {
    priceValidationError = "Price must be a valid number.";
  } else if (
    minParsed.value !== null &&
    maxParsed.value !== null &&
    minParsed.value > maxParsed.value
  ) {
    priceValidationError = "Minimum price cannot be greater than maximum price.";
  }

  // While the price range is invalid, don't apply a broken price filter —
  // the validation message above explains why, instead of silently showing
  // zero/unexpected results.
  const effectiveMinPrice = priceValidationError ? null : minParsed.value;
  const effectiveMaxPrice = priceValidationError ? null : maxParsed.value;

  const filtersActive =
    status !== "" ||
    codeInput.trim() !== "" ||
    minPriceInput.trim() !== "" ||
    maxPriceInput.trim() !== "";

  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        status,
        code: codeInput,
        minPrice: effectiveMinPrice,
        maxPrice: effectiveMaxPrice,
      }),
    [products, status, codeInput, effectiveMinPrice, effectiveMaxPrice]
  );

  const handleClearAllFilters = () => {
    setStatus("");
    setCodeInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
  };

  return (
    <div clasName = {animateProductCards ? "home-button-enter" : ""} >
    <div className="min-h-screen w-full flex flex-col items-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4 py-10">
      <main className="w-full max-w-5xl">
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Products
            </h1>
            {hasNavigationData ? (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {filtersActive
                  ? `${filteredProducts.length} of ${products.length} ${
                      products.length === 1 ? "product" : "products"
                    } match`
                  : `${products.length} ${
                      products.length === 1 ? "product" : "products"
                    } found`}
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
              No product data to display. Please go back to Home and click
              Products again.
            </p>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
            >
              Back to Home
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-10 text-center text-gray-600">
            No products available.
          </div>
        ) : (
          <>
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-5 mb-6 text-left">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs sm:text-sm font-bold text-gray-700 uppercase tracking-wide">
                  Filters
                </h2>
                {filtersActive ? (
                  <button
                    onClick={handleClearAllFilters}
                    className="text-xs sm:text-sm font-semibold text-purple-600 hover:text-purple-800 focus:outline-none focus:underline"
                  >
                    Clear All Filters
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label
                    htmlFor="filter-status"
                    className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="filter-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  >
                    <option value="">All Statuses</option>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-code"
                    className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
                  >
                    Product Code
                  </label>
                  <div className="relative">
                    <input
                      id="filter-code"
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="e.g. SKU-1234"
                      className="w-full px-3 py-2 pr-8 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                    {codeInput ? (
                      <button
                        type="button"
                        onClick={() => setCodeInput("")}
                        aria-label="Clear product code filter"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        ×
                      </button>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="filter-min-price"
                    className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
                  >
                    Min Price
                  </label>
                  <input
                    id="filter-min-price"
                    type="number"
                    inputMode="decimal"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    placeholder="No minimum"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-max-price"
                    className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
                  >
                    Max Price
                  </label>
                  <input
                    id="filter-max-price"
                    type="number"
                    inputMode="decimal"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    placeholder="No maximum"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              {priceValidationError ? (
                <p className="text-xs sm:text-sm text-red-600 mt-3">
                  {priceValidationError}
                </p>
              ) : null}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 p-10 text-center text-gray-600">
                No products match the selected filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id ?? idx} product={product} />
                ))}
              </div>
            )}
          </>
        )}

        <div className="flex justify-center mt-8">
          <p className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-md shadow-lg border-l-4 border-purple-light animate-pulse">
            <span className="icon-gradient-purple">✨ Built by HCL Mosaic Vibe Studio</span>
          </p>
        </div>
      </main>
    </div>
    </div>
  );
}

export default ProductsScreen;
