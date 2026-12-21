/**
 * Product shape returned by the Foundry `getProducts` Integration Service.
 * Fields match the service's documented response; any field may be missing
 * or null on individual records, so every field is nullable here and
 * normalized defensively in `normalizeProducts`.
 */
export interface Product {
  id: string | number;
  sku: string | null;
  brand: string | null;
  category: string | null;
  description: string | null;
  price: number | null;
  stock: number | null;
  availabilityStatus: string | null;
  minimumOrderQuantity: number | null;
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

function normalizeProduct(raw: any, fallbackId: number): Product {
  return {
    id: raw?.id ?? raw?.sku ?? fallbackId,
    sku: toStringOrNull(raw?.sku),
    brand: toStringOrNull(raw?.brand),
    category: toStringOrNull(raw?.category),
    description: toStringOrNull(raw?.description),
    price: toNumberOrNull(raw?.price),
    stock: toNumberOrNull(raw?.stock),
    availabilityStatus: toStringOrNull(raw?.availabilityStatus),
    minimumOrderQuantity: toNumberOrNull(raw?.minimumOrderQuantity),
  };
}

/**
 * The raw `getProducts` integration service response shape can vary (a bare
 * array, or wrapped under a common key like `products`/`data`/`items`).
 * Normalize defensively so the UI renders sensibly regardless of exact
 * wrapping, and so missing/null fields on individual products never break
 * rendering.
 */
export function normalizeProducts(raw: any): Product[] {
  const candidates = [
    raw,
    raw?.products,
    raw?.data?.products,
    raw?.data,
    raw?.items,
    raw?.results,
    raw?.response?.products,
    raw?.response,
  ];
  const arr = candidates.find((c) => Array.isArray(c)) ?? [];
  return arr.map((item: any, idx: number) => normalizeProduct(item, idx));
}
