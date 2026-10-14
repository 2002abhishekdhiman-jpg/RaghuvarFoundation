"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { authService } from "@/lib/services/auth.service";
import { ApiError } from "@/lib/api-client";
import { GradientButton } from "@/components/ui/gradient-button";

const ease = [0.22, 1, 0.36, 1] as const;

function AdminLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [state, setState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setError(null);
    setFieldErrors({});

    try {
      const res = await authService.login(email, password, remember);

      window.localStorage.setItem("rf_token", res.data.token);
      // Cookie marker for the edge middleware (non-sensitive, just a flag).
      document.cookie = "rf_admin=1; path=/; max-age=43200; samesite=lax";

      router.replace(next);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setError("Something went wrong. Try again.");
      }
      setState("idle");
    }
  };

  const inputCls =
    "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-mute/60 focus:border-brand";

  return (
    <main suppressHydrationWarning className="grid min-h-[100dvh] place-items-center bg-cream px-4 py-10">
      <motion.div suppressHydrationWarning
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl border border-black/5 bg-white p-7 shadow-[0_18px_60px_rgba(14,26,58,.10)] md:p-9">
          <div className="text-center">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand/10">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-brand">
                <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
                <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
                <circle cx="12" cy="15.2" r="1.3" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <h1 className="text-2xl font-extrabold">Admin Login</h1>
            <p className="mt-1.5 text-xs text-mute">Raghuvar Foundation management platform</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-xl border border-[#e5484d]/20 bg-[#e5484d]/5 px-4 py-3 text-xs font-semibold text-[#c53740]"
              role="alert"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@raghuvarfoundation.org"
                className={inputCls}
                aria-invalid={Boolean(fieldErrors.email)}
                suppressHydrationWarning
              />
              {fieldErrors.email && <p className="mt-1.5 text-[11px] text-[#c53740]">{fieldErrors.email[0]}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className={`${inputCls} pr-16`}
                  aria-invalid={Boolean(fieldErrors.password)}
                  suppressHydrationWarning
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-brand"
                  aria-label={show ? "Hide password" : "Show password"}
                  suppressHydrationWarning
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1.5 text-[11px] text-[#c53740]">{fieldErrors.password[0]}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-mute">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-black/20 accent-[#f0a30a]"
                />
                Remember me
              </label>
              <a href="/admin/forgot-password" className="text-xs font-bold text-brand hover:underline">
                Forgot password?
              </a>
            </div>

            <GradientButton
              type="submit"
              disabled={state === "loading"}
              size="block"
              className="py-3.5"
              suppressHydrationWarning
            >
              {state === "loading" ? "Signing in…" : "Sign In"}
            </GradientButton>
          </form>
        </div>

        <p className="mt-5 text-center text-[11px] text-mute">
          Authorized personnel only. All activity is logged.
        </p>
      </motion.div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <main className="grid min-h-[100dvh] place-items-center bg-cream px-4">
        <div className="h-10 w-10 animate-pulse rounded-full bg-brand/20" />
      </main>
    }>
      <AdminLoginForm />
    </Suspense>
  );
}
