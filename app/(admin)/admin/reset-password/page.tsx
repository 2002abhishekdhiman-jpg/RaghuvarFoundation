"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { authService } from "@/lib/services/auth.service";
import { ApiError } from "@/lib/api-client";
import { GradientButton } from "@/components/ui/gradient-button";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setState("loading");
    setError(null);
    try {
      await authService.resetPassword({ token, email, password, password_confirmation: confirm });
      setState("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      setState("idle");
    }
  };

  const inputCls =
    "w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none transition focus:border-brand";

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
            <h1 className="text-xl font-extrabold">Password updated</h1>
            <p className="mt-2 text-sm text-mute">You can now sign in with your new password.</p>
            <GradientButton asChild className="mt-6">
              <a href="/admin/login">Go to login</a>
            </GradientButton>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold">Reset password</h1>
            <p className="mt-1.5 text-xs text-mute">Paste the token from your email and choose a new password.</p>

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
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="token" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                  Reset token
                </label>
                <input id="token" required value={token} onChange={(e) => setToken(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                  New password (min 10 chars)
                </label>
                <input id="password" type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="confirm" className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute">
                  Confirm password
                </label>
                <input id="confirm" type="password" required minLength={10} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
              </div>
              <GradientButton type="submit" disabled={state === "loading"} size="block" className="py-3.5">
                {state === "loading" ? "Updating…" : "Update password"}
              </GradientButton>
            </form>
          </>
        )}
      </motion.div>
    </main>
  );
}
