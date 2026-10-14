"use client";

/**
 * Admin-only providers: TanStack Query + sessionStorage persistence.
 * Persisted cache (F5 par instant paint) sirf non-PII queries —
 * dashboard aggregates, donation overview, lookups, me. CRUD lists
 * (names/emails/phones) kabhi persist nahi hote.
 */
import { useRef } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { APP_CACHE_VERSION, makeQueryClient } from "@/lib/query/query-client";
import { shouldPersist } from "@/lib/query/keys";
import { Toaster } from "@/components/admin/ui/Toast";

const STORAGE_KEY = "rf_rq_cache";
const MAX_AGE = 24 * 60 * 60 * 1000; // 24h

export default function AdminProviders({ children }: { children: React.ReactNode }) {
  const queryClientRef = useRef<QueryClient | null>(null);
  if (!queryClientRef.current) queryClientRef.current = makeQueryClient();
  const queryClient = queryClientRef.current;

  const persisterRef = useRef<ReturnType<typeof createSyncStoragePersister> | null>(null);
  if (!persisterRef.current) {
    // SSR me sessionStorage nahi hota — memory shim se type-safe rehta hai
    const storage =
      typeof window !== "undefined"
        ? window.sessionStorage
        : ({ getItem: () => null, setItem: () => {}, removeItem: () => {} } as unknown as Storage);
    persisterRef.current = createSyncStoragePersister({ storage, key: STORAGE_KEY });
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: persisterRef.current,
        maxAge: MAX_AGE,
        buster: APP_CACHE_VERSION,
        dehydrateOptions: {
          shouldDehydrateQuery: (query) =>
            query.state.status === "success" &&
            Boolean(query.meta?.persist) &&
            shouldPersist(query.queryKey),
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </PersistQueryClientProvider>
  );
}

/** Logout/401 par: in-memory cache + persisted sessionStorage dono saaf karo. */
export function clearAdminCaches(queryClient: QueryClient) {
  queryClient.clear();
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage disabled — ignore */
    }
  }
}
