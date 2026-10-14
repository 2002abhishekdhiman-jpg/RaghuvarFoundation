/**
 * Single entry point for ALL backend communication.
 * Component → Hook → Service → this client → Laravel.
 * Next.js never touches MySQL directly.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const BASE = `${API_URL}/api/v1`;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean; // attach bearer token (admin calls)
  signal?: AbortSignal;
  /** Request cache mode. Admin GETs stay no-store (TanStack Query is the cache). */
  cache?: RequestCache;
  /** Next.js fetch cache hints — public GETs ke liye revalidate/tags. */
  next?: { revalidate?: number; tags?: string[] };
};

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("rf_token");
}

export async function apiClient<T>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };

  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.auth !== false) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: opts.method ?? "GET",
      headers,
      credentials: "include", // sanctum SPA cookie
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
      cache: opts.cache ?? (opts.next ? "default" : "no-store"),
      ...(opts.next ? { next: opts.next } : {}),
    });
  } catch {
    throw new ApiError(0, "Network error. Is the backend running?");
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.message ?? `Request failed (${res.status})`,
      json?.errors,
    );
  }

  return json as T;
}

/**
 * Multipart upload — file ko backend bhejta hai (→ Cloudinary).
 * Content-Type manually set NA karo: browser khud `multipart/form-data`
 * boundary attach karta hai, warna request toot jati hai.
 */
export async function apiUpload<T>(path: string, formData: FormData, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers,
      credentials: "include",
      body: formData,
      signal,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Network error. Is the backend running?");
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    // Laravel validation (file too large / wrong mime) `errors` me aati hai —
    // pehla message hi user ko dikhana sabse helpful hota hai.
    const firstError = json?.errors ? Object.values(json.errors).flat()[0] : undefined;
    throw new ApiError(res.status, firstError ?? json?.message ?? `Upload failed (${res.status})`, json?.errors);
  }

  return json as T;
}

/** Standard Laravel response envelope. */
export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Paginated list envelope (Laravel paginator meta). */
export interface ApiListEnvelope<T> extends ApiEnvelope<T[]> {
  meta?: { current_page: number; last_page: number; per_page: number; total: number };
}
