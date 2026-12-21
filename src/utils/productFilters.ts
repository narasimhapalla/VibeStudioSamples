/**
 * Pure, UI-independent product filtering logic for the Products Screen.
 * Kept separate from rendering so the filter rules can be reasoned about
 * (and tested) without any React/JSX involved.
 */
import type { Product } from "../types/product";

export interface ProductFilterValues {
  /** Empty string means "All Statuses" (no status filtering applied). */
  status: string;
  /** Raw product-code search text. Matched case-insensitively against `sku`, substring match. */
  code: string;
  /** Parsed minimum price, or null if not set/invalid. */
  minPrice: number | null;
  /** Parsed maximum price, or null if not set/invalid. */
  maxPrice: number | null;
}

export const EMPTY_FILTERS: ProductFilterValues = {
  status: "",
  code: "",
  minPrice: null,
  maxPrice: null,
};

export function hasActiveFilters(filters: ProductFilterValues): boolean {
  return (
    filters.status !== "" ||
    filters.code.trim() !== "" ||
    filters.minPrice !== null ||
    filters.maxPrice !== null
  );
}

/**
 * Parses a raw price input string into either a finite number or null
 * (empty input), flagging genuinely invalid (non-numeric) input separately
 * so the UI can surface a validation message instead of silently ignoring it.
 */
export function parsePriceInput(raw: string): {
  value: number | null;
  invalid: boolean;
} {
  const trimmed = raw.trim();
  if (trimmed === "") return { value: null, invalid: false };
  const num = Number(trimmed);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { value: null, invalid: true };
  }
  return { value: num, invalid: false };
}

/**
 * Returns the distinct, sorted `availabilityStatus` values found across the
 * full (unfiltered) product collection, for populating the Status dropdown.
 */
export function getDistinctStatuses(products: Product[]): string[] {
  const set = new Set<string>();
  for (const p of products) {
    if (p.availabilityStatus) set.add(p.availabilityStatus);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Applies all three filter criteria together (AND semantics) — a product
 * must satisfy every active filter to be included. An inactive filter
 * (empty status, empty code, null price bound) never excludes a product.
 */
export function filterProducts(
  products: Product[],
  filters: ProductFilterValues
): Product[] {
  const codeQuery = filters.code.trim().toLowerCase();

  return products.filter((product) => {
    if (filters.status && (product.availabilityStatus ?? "") !== filters.status) {
      return false;
    }

    if (codeQuery) {
      const sku = (product.sku ?? "").toLowerCase();
      if (!sku.includes(codeQuery)) return false;
    }

    if (filters.minPrice !== null) {
      if (product.price === null || product.price < filters.minPrice) return false;
    }

    if (filters.maxPrice !== null) {
      if (product.price === null || product.price > filters.maxPrice) return false;
    }

    return true;
  });
}
