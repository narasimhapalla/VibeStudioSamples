/**
 * Cart shape returned by the Foundry `JalaDummyJson` Integration Service's
 * `carts` operation (proxies https://dummyjson.com/carts). Fields match the
 * service's documented response; any field may be missing or null on
 * individual records, so every field is nullable here and normalized
 * defensively in `normalizeCarts`.
 */
export interface CartProduct {
  id: string | number;
  title: string | null;
  price: number | null;
  quantity: number | null;
  total: number | null;
  discountPercentage: number | null;
  discountedTotal: number | null;
  thumbnail: string | null;
}

export interface Cart {
  id: string | number;
  products: CartProduct[];
  total: number | null;
  discountedTotal: number | null;
  userId: number | null;
  totalProducts: number | null;
  totalQuantity: number | null;
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  return Number.isNaN(num) ? null : num;
}

function toStringOrNull(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return String(value);
}

function extractArray(raw: any, keys: string[]): any[] {
  const candidates = [raw, ...keys.map((k) => raw?.[k])];
  return candidates.find((c) => Array.isArray(c)) ?? [];
}

function normalizeCartProduct(raw: any, fallbackId: number): CartProduct {
  return {
    id: raw?.id ?? fallbackId,
    title: toStringOrNull(raw?.title),
    price: toNumberOrNull(raw?.price),
    quantity: toNumberOrNull(raw?.quantity),
    total: toNumberOrNull(raw?.total),
    discountPercentage: toNumberOrNull(raw?.discountPercentage),
    discountedTotal: toNumberOrNull(raw?.discountedTotal),
    thumbnail: toStringOrNull(raw?.thumbnail),
  };
}

function normalizeCart(raw: any, fallbackId: number): Cart {
  const rawProducts = extractArray(raw?.products ? { products: raw.products } : raw, [
    "products",
  ]);
  return {
    id: raw?.id ?? fallbackId,
    products: rawProducts.map((p: any, idx: number) => normalizeCartProduct(p, idx)),
    total: toNumberOrNull(raw?.total),
    discountedTotal: toNumberOrNull(raw?.discountedTotal),
    userId: toNumberOrNull(raw?.userId),
    totalProducts: toNumberOrNull(raw?.totalProducts),
    totalQuantity: toNumberOrNull(raw?.totalQuantity),
  };
}

/**
 * The raw `carts` integration service response shape can vary (a bare
 * array, or wrapped under a common key like `carts`/`data`/`items` — the
 * dummyjson.com/carts endpoint itself returns `{ carts: [...], total, skip,
 * limit }`). Normalize defensively so the UI renders sensibly regardless of
 * exact wrapping, and so missing/null fields on individual carts/products
 * never break rendering.
 */
export function normalizeCarts(raw: any): Cart[] {
  const candidates = [
    raw,
    raw?.carts,
    raw?.data?.carts,
    raw?.data,
    raw?.items,
    raw?.results,
    raw?.response?.carts,
    raw?.response,
  ];
  const arr = candidates.find((c) => Array.isArray(c)) ?? [];
  return arr.map((item: any, idx: number) => normalizeCart(item, idx));
}
