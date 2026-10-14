/**
 * Central query keys — har consumer yahin se import kare.
 * params ko query key me serialize karna zaroori hai (object prop
 * infinite-refetch loop se bachata hai).
 */

type Params = Record<string, unknown> | undefined;

const stable = (params?: Params): Params =>
  params ? Object.fromEntries(Object.entries(params).sort(([a], [b]) => a.localeCompare(b))) : params;

export const qk = {
  me: () => ["me"] as const,
  dashboard: (scope?: string) => ["dashboard", scope ?? "all"] as const,
  donationOverview: (params?: Params) => ["donation-overview", stable(params)] as const,
  crud: (module: string, params?: Params) => ["crud", module, stable(params)] as const,
  lookup: (name: string) => ["lookup", name] as const,
};

/** Modules jo dashboard stats feed karte hain — mutation par ye bhi invalidate. */
export const DASHBOARD_FEEDERS = new Set([
  "donations",
  "campaigns",
  "volunteers",
  "fundraisers",
  "support-requests",
  "events",
  "transactions",
]);

/** Sirf non-PII queries persist karo (sessionStorage, hard reload ke liye). */
export function shouldPersist(queryKey: readonly unknown[]): boolean {
  const root = queryKey[0];
  return root === "dashboard" || root === "donation-overview" || root === "lookup" || root === "me";
}
