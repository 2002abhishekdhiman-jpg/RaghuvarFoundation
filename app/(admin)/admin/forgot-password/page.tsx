"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { authService } from "@/lib/services/auth.service";
import { ApiError } from "@/lib/api-client";
import { GradientButton } from "@/components/ui/gradient-button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setError(null);
    try {
      await authService.forgotPassword(email);
      setState("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      setState("idle");
    }
  };

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-cream px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-7 shadow-[0_18px_60px_rgba(14,26,58,.10)] md:p-9"
      >
        {state === "done" ? (
          <div className="text-center">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-forest text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m5.2 12.6 4.6 4.6L18.8 7.2" />
              </svg>
            </span>
            <h1 className="text-xl font-extrabold">Check your email</h1>
            <p className="mt-2 text-sm text-mute">
              If the address exists, a password reset link has been sent.
            </p>
            <GradientButton asChild className="mt-6">
              <a href="/admin/login">Back to login</a>
            </GradientButton>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold">Forgot password</h1>
            <p className="mt-1.5 text-xs text-mute">Enter your admin email and we will send a reset link.</p>

            {error && (
              <div className="mt-6 rounded-xl border border-[#e5484d]/20 bg-[#e5484d]/5 px-4 py-3 text-xs font-semibold text-[#c53740]" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@raghuvarfoundation.org"
                  className="w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none transition focus:border-brand"
                />
              </div>
              <GradientButton type="submit" disabled={state === "loading"} size="block" className="py-3.5">
                {state === "loading" ? "Sending…" : "Send reset link"}
              </GradientButton>
              <p className="text-center text-xs text-mute">
                Remembered it?{" "}
                <a href="/admin/login" className="font-bold text-brand hover:underline">
                  Back to login
                </a>
              </p>
            </form>
          </>
        )}
      </motion.div>
    </main>
  );
}
