"use client";

/**
 * Single source of truth for the logged-in admin.
 * - rf_user se instant first paint (no flash)
 * - useQuery(qk.me) background me /auth/me se refresh karta hai (5 min staleTime)
 * - Sirf 401 par logout. Network error / 5xx par session rehta hai + error flag.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { authService } from "@/lib/services/auth.service";
import { qk } from "@/lib/query/keys";
import { clearAdminCaches } from "@/components/admin/AdminProviders";
import type { AdminUserPayload } from "@/lib/types/admin-user";

interface AdminAuthCtx {
  user: AdminUserPayload | null;
  /** true jab background /auth/me fail ho (backend down) — banner dikhane ke liye. */
  degraded: boolean;
  can: (permission?: string) => boolean;
  logout: () => Promise<void>;
}

const Ctx = createContext<AdminAuthCtx | null>(null);

function readCachedUser(): AdminUserPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("rf_user");
    return raw ? (JSON.parse(raw) as AdminUserPayload) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const meQuery = useQuery({
    queryKey: qk.me(),
    queryFn: () => authService.me(),
    meta: { persist: true },
    staleTime: 5 * 60_000,
    retry: (count, err) => !(err instanceof ApiError && err.status < 500) && count < 2,
  });

  // localStorage sirf mount ke baad (effect me) read karo — render ke dauran
  // read karne par server (null) vs client (user) hydration mismatch hota tha.
  const [cachedUser, setCachedUser] = useState<AdminUserPayload | null>(null);
  useEffect(() => {
    setCachedUser(readCachedUser());
  }, []);

  // rf_user ko server se fresh user se sync rakho (effect = render side-effect nahi)
  const freshUser = meQuery.data?.data ?? null;
  useEffect(() => {
    if (!freshUser) return;
    try {
      const serialized = JSON.stringify(freshUser);
      if (window.localStorage.getItem("rf_user") !== serialized) {
        window.localStorage.setItem("rf_user", serialized);
      }
    } catch {
      /* storage full/blocked — ignore */
    }
  }, [freshUser]);

  const unauthorized = meQuery.error instanceof ApiError && meQuery.error.status === 401;

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* token already invalid — cleanup phir bhi karo */
    }
    window.localStorage.removeItem("rf_token");
    window.localStorage.removeItem("rf_user");
    document.cookie = "rf_admin=; path=/; max-age=0";
    clearAdminCaches(queryClient);
    router.replace("/admin/login"); // window.location nahi — App Router navigation
  }, [queryClient, router]);

  const user = freshUser ?? cachedUser;

  const can = useCallback(
    (permission?: string) => {
      if (!permission) return true;
      if (!user) return false;
      if (user.is_super_admin || user.permissions.includes("*")) return true;
      if (user.permissions.includes(permission)) return true;
      const module = permission.split(".")[0];
      return user.permissions.includes(`${module}.*`);
    },
    [user],
  );

  const value = useMemo<AdminAuthCtx>(
    () => ({ user, degraded: Boolean(meQuery.error) && !unauthorized, can, logout }),
    [user, meQuery.error, unauthorized, can, logout],
  );

  // Real 401 → logout (render ke dauran nahi, effect me)
  useEffect(() => {
    if (unauthorized && user) void logout();
  }, [unauthorized, user, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminUser(): AdminAuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminUser must be used inside <AuthProvider>");
  return ctx;
}
