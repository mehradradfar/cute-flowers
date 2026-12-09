/** Django API client. With no NEXT_PUBLIC_API_URL set, the site runs as a self-contained design preview. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
export const apiEnabled = Boolean(API_URL);

const TOKEN_KEY = "cf-token";

export const auth = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(public status: number, public fields: Record<string, string>) {
    super(Object.values(fields)[0] || "Something went wrong. Please try again.");
  }
}

function flatten(body: unknown): Record<string, string> {
  if (!body || typeof body !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
    const first = Array.isArray(v) ? v[0] : v;
    out[k] = typeof first === "string" ? first : typeof first === "object" ? Object.values(flatten(first))[0] ?? "" : String(first);
  }
  return out;
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = auth.get();
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/${path}`, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Token ${token}` } : {}) },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, { network: "We couldn't reach the shop. Check your connection and try again." });
  }
  if (res.status === 401) auth.clear();
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const fields = flatten(body);
    if (res.status === 429) fields.throttled = "Too many attempts. Please wait a little and try again.";
    throw new ApiError(res.status, fields);
  }
  return body as T;
}

/** Cart lines → the order API's item format. */
export type CustomSpec = { budget: string; mode?: "florist" | "palette" | "flowers"; florist: boolean; palette: string | null; flowers: string[]; occasion: string; notes: string };
