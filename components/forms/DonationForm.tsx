"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "../ui/Icon";
import { checkoutService, loadRazorpayScript } from "@/lib/services/checkout.service";
import { ApiError } from "@/lib/api-client";

const ease = [0.22, 1, 0.36, 1] as const;
const presets = [500, 1000, 2500, 5000];

const label = "mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute";
const field =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-mute/60 hover:border-black/20 focus:border-brand";

const step = "mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-ink";
const stepNo =
  "grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-[10px] font-extrabold text-white";

const impact = (v: number) => {
  if (v >= 5000) return "Sponsors a child's school kit + books for a full year.";
  if (v >= 2500) return "Feeds a family of four with ration kits for a month.";
  if (v >= 1000) return "Serves ~40 hot meals in our community kitchen.";
  return "Covers medicines and care for an elder for a week.";
};

export default function DonationForm({ causes }: { causes: { slug: string; label: string }[] }) {
  const [freq, setFreq] = useState<"once" | "monthly">("once");
  const [amount, setAmount] = useState(1000);
  const [custom, setCustom] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const value = custom ? Number(custom) || 0 : amount;
  const inr = (n: number) => n.toLocaleString("en-IN");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (value <= 0 || state === "sending") return;
    setError(null);
    setState("sending");

    try {
      const fd = new FormData(e.currentTarget);
      const causeSlug = String(fd.get("cause") ?? "");

      // 1. Backend me pending donation + Razorpay order banao
      const orderRes = await checkoutService.createOrder({
        amount: value,
        donor_name: String(fd.get("name") ?? ""),
        donor_email: String(fd.get("email") ?? ""),
        donation_type: freq === "monthly" ? "monthly" : "one_time",
        ...(causeSlug ? { cause_slug: causeSlug } : {}),
      });
      const order = orderRes.data;

      // 2. Razorpay checkout kholo
      await loadRazorpayScript();
      const RazorpayCtor = (window as unknown as { Razorpay: new (o: Record<string, unknown>) => { open: () => void } }).Razorpay;
      if (!RazorpayCtor) throw new Error("Payment gateway could not be loaded. Please try again.");

      await new Promise<void>((resolve, reject) => {
        const rzp = new RazorpayCtor({
          key: order.key_id,
          order_id: order.order_id,
          amount: order.amount,
          currency: order.currency,
          name: "Raghuvar Foundation",
          description: `${freq === "monthly" ? "Monthly" : "One-time"} donation · ${order.donation_number}`,
          prefill: {
            name: String(fd.get("name") ?? ""),
            email: String(fd.get("email") ?? ""),
          },
          theme: { color: "#f0a30a" },
          handler: async (res: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await checkoutService.verify(res);
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: () => reject(new Error("Payment cancelled. Your card was not charged.")),
          },
        });
        rzp.open();
      });

      setState("done");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.";
      setError(msg);
      setState("idle");
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-black/5 bg-white p-6 shadow-[0_14px_44px_rgba(14,26,58,.10)] md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold md:text-2xl">Make a Donation</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-mute">Secure · 80G receipt · Cancel anytime</p>
        </div>
        <div className="flex w-full rounded-full bg-cream p-1 sm:w-auto">
          {(["once", "monthly"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFreq(f)}
              className={`relative flex-1 rounded-full px-5 py-2 text-xs font-bold transition-colors sm:flex-none ${
                freq === f ? "text-white" : "text-mute hover:text-ink"
              }`}
            >
              {freq === f && (
                <motion.span
                  layoutId="freq-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-forest"
                />
              )}
              <span className="relative">{f === "once" ? "One-time" : "Monthly"}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="my-6 h-px bg-black/5" />

      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="rounded-2xl bg-cream p-8 text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
              className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand text-white"
            >
              <Icon name="heart" size={26} strokeWidth={2} hover={false} />
            </motion.span>
            <h3 className="mt-4 text-lg font-extrabold">Thank You for Giving!</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-mute">
              Your {freq === "monthly" ? "monthly " : ""}gift of ₹{inr(value)} will be processed shortly. Your 80G
              receipt will reach your email.
            </p>
            <button type="button" onClick={() => setState("idle")} className="btn-brand mt-6">
              Make Another Donation
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease }}
            onSubmit={submit}
            className="space-y-7"
          >
            <div>
              <p className={step}>
                <span className={stepNo}>1</span> Choose an Amount
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setAmount(p);
                      setCustom("");
                    }}
                    className={`rounded-xl border px-2 py-4 text-sm font-extrabold transition ${
                      !custom && amount === p
                        ? "border-brand bg-brand/10 text-brand-dark shadow-[0_6px_18px_rgba(240,163,10,.18)]"
                        : "border-black/10 text-ink hover:border-brand hover:bg-brand/5"
                    }`}
                  >
                    ₹{inr(p)}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-black/10 px-4 transition focus-within:border-brand hover:border-black/20">
                <span className="text-sm font-bold text-mute">₹</span>
                <input
                  aria-label="Custom amount"
                  inputMode="numeric"
                  placeholder="Or enter a custom amount"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, ""))}
                  className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mute/60"
                />
              </div>

              <p className="mt-3 flex items-start gap-2 rounded-xl bg-cream px-4 py-3 text-[11px] leading-relaxed text-mute">
                <span className="mt-0.5 shrink-0 text-brand">
                  <Icon name="heart" size={14} hover={false} />
                </span>
                {impact(value)}
              </p>
            </div>

            <div>
              <p className={step}>
                <span className={stepNo}>2</span> Select a Cause
              </p>
              <select id="df-cause" name="cause" className={field} defaultValue="">
                <option value="">Where needed most</option>
                {causes.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className={step}>
                <span className={stepNo}>3</span> Your Details
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="df-name">
                    Full Name *
                  </label>
                  <input id="df-name" name="name" required placeholder="Your name" className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="df-email">
                    Email *
                  </label>
                  <input
                    id="df-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className={field}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-cream px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-mute">
                  {freq === "monthly" ? "Monthly gift" : "One-time gift"}
                </span>
                <span className="text-lg font-extrabold text-ink">₹{inr(value)}</span>
              </div>
            </div>

            <div>
              {error && (
                <p role="alert" className="mb-3 rounded-xl border border-[#e5484d]/25 bg-[#e5484d]/8 px-4 py-3 text-xs font-semibold text-[#c53740]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={state === "sending" || value <= 0}
                className="btn-brand w-full justify-center py-4 text-sm disabled:opacity-70"
              >
                {state === "sending"
                  ? "Processing…"
                  : `Donate ₹${inr(value)}${freq === "monthly" ? " / month" : ""}`}
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-mute">
                By continuing you agree to our terms. Payments are encrypted end-to-end.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
