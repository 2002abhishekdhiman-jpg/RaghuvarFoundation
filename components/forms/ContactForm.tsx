"use client";
import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import Icon from "../ui/Icon";
import { publicService } from "@/lib/services/dashboard.service";
import { ApiError } from "@/lib/api-client";

const ease = [0.22, 1, 0.36, 1] as const;

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const item: Variants = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } };

const label = "mb-2 block text-[11px] font-bold uppercase tracking-wider text-mute";
const field =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-mute/60 hover:border-black/20 focus:border-brand";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    setError(null);
    setState("sending");

    const fd = new FormData(e.currentTarget);
    try {
      await publicService.contact({
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        phone: String(fd.get("phone") ?? "") || undefined,
        subject: String(fd.get("subject") ?? "") || undefined,
        message: String(fd.get("message") ?? ""),
      });
      setState("done"); // super-admin ko notification chala jata hai
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message. Please try again.");
      setState("idle");
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-black/5 bg-white p-6 shadow-[0_14px_44px_rgba(14,26,58,.10)] md:p-8">
      <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand">
        <Icon name="send" size={20} />
      </span>
      <h2 className="text-xl font-extrabold md:text-2xl">Send Us a Message</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-mute">
        Fill the form and our team will reply within one working day.
      </p>

      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="mt-7 rounded-2xl bg-cream p-8 text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
              className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-forest text-white"
            >
              <Icon name="check" size={26} strokeWidth={2.2} hover={false} />
            </motion.span>
            <h3 className="mt-4 text-lg font-extrabold">Message Sent!</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-mute">
              Thank you for reaching out. Our team will get back to you within one working day.
            </p>
            <button type="button" onClick={() => setState("idle")} className="btn-brand mt-6">
              Send Another Message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            variants={list}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -10 }}
            onSubmit={submit}
            className="mt-7 space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <motion.div variants={item}>
                <label className={label} htmlFor="cf-name">
                  Full Name *
                </label>
                <input id="cf-name" name="name" required placeholder="Your name" className={field} />
              </motion.div>
              <motion.div variants={item}>
                <label className={label} htmlFor="cf-phone">
                  Phone *
                </label>
                <input
                  id="cf-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  className={field}
                />
              </motion.div>
            </div>

            <motion.div variants={item}>
              <label className={label} htmlFor="cf-email">
                Email *
              </label>
              <input
                id="cf-email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className={field}
              />
            </motion.div>

            <motion.div variants={item}>
              <label className={label} htmlFor="cf-subject">
                What is this about?
              </label>
              <select id="cf-subject" name="subject" className={field} defaultValue="Volunteer">
                <option>Volunteer</option>
                <option>Donation &amp; Payments</option>
                <option>Corporate Partnership</option>
                <option>Events &amp; Drives</option>
                <option>Other</option>
              </select>
            </motion.div>

            <motion.div variants={item}>
              <label className={label} htmlFor="cf-message">
                Message *
              </label>
              <textarea
                id="cf-message"
                name="message"
                rows={5}
                required
                maxLength={600}
                placeholder="Tell us how you would like to help…"
                className={`${field} resize-none`}
              />
              <p className="mt-1.5 text-right text-[10px] text-mute/70">Max 600 characters</p>
            </motion.div>

            <motion.div variants={item} className="pt-1">
              {error && (
                <p role="alert" className="mb-3 rounded-xl border border-[#e5484d]/25 bg-[#e5484d]/8 px-4 py-3 text-xs font-semibold text-[#c53740]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={state === "sending"}
                className="btn-brand w-full justify-center py-3.5 disabled:opacity-70"
              >
                {state === "sending" ? "Sending…" : "Send Message"}
              </button>
              <p className="mt-3 text-center text-[11px] text-mute">
                We never share your details. Prefer to talk? Call the number on the left.
              </p>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
