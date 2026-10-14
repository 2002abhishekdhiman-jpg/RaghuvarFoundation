/**
 * Single shared QueryClient for the admin panel.
 * Stale-while-revalidate model: cached data renders instantly,
 * background refetch happens only after staleTime.
 */
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";

export const APP_CACHE_VERSION = "v1";

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status < 500) return false;
          return failureCount < 2;
        },
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** Browser me singleton — SSR se cross-user leak nahi hona chahiye. */
export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") return makeQueryClient();
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}
