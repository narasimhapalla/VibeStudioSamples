/**
 * User shape returned by the Foundry `JalaDummyJson` Integration Service's
 * `JalaUsers` operation (proxies https://dummyjson.com/users). Fields match
 * the service's documented response; any field may be missing or null on
 * individual records, so every field is nullable here and normalized
 * defensively in `normalizeUsers`.
 */
export interface User {
  id: string | number;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  age: number | null;
  gender: string | null;
  email: string | null;
  phone: string | null;
  username: string | null;
  birthDate: string | null;
  weight: number | null;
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

function normalizeUser(raw: any, fallbackId: number): User {
  return {
    id: raw?.id ?? raw?.username ?? fallbackId,
    firstName: toStringOrNull(raw?.firstName),
    lastName: toStringOrNull(raw?.lastName),
    middleName: toStringOrNull(raw?.middleName),
    age: toNumberOrNull(raw?.age),
    gender: toStringOrNull(raw?.gender),
    email: toStringOrNull(raw?.email),
    phone: toStringOrNull(raw?.phone),
    username: toStringOrNull(raw?.username),
    birthDate: toStringOrNull(raw?.birthDate),
    weight: toNumberOrNull(raw?.weight),
  };
}

/**
 * The raw `JalaUsers` integration service response shape can vary (a bare
 * array, or wrapped under a common key like `users`/`data`/`items` — the
 * dummyjson.com/users endpoint itself returns `{ users: [...], total, skip,
 * limit }`). Normalize defensively so the UI renders sensibly regardless of
 * exact wrapping, and so missing/null fields on individual users never
 * break rendering.
 */
export function normalizeUsers(raw: any): User[] {
  const candidates = [
    raw,
    raw?.users,
    raw?.data?.users,
    raw?.data,
    raw?.items,
    raw?.results,
    raw?.response?.users,
    raw?.response,
  ];
  const arr = candidates.find((c) => Array.isArray(c)) ?? [];
  return arr.map((item: any, idx: number) => normalizeUser(item, idx));
}
