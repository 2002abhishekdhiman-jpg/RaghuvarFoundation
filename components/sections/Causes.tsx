"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Media from "../ui/Media";
import Heading from "../ui/Heading";
import type { Cause } from "@/lib/types";

const bar = { brand: "bg-brand", teal: "bg-[#1aa37a]", rose: "bg-[#e5484d]" };
const tone = { brand: "warm", teal: "teal", rose: "rose" } as const;
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function Causes({ causes }: { causes: Cause[] }) {
  return (
    <section id="donations" className="pb-16">
      <div className="wrap">
        <Heading eyebrow="Featured Causes" title="Find the popular cause" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {causes.map((c, i) => {
            // Goal tab tak admin ne set nahi kiya → progress bar dikhana meaningless
            const hasGoal = c.goal > 0;
            const pct = hasGoal ? Math.min(100, Math.round((c.raised / c.goal) * 100)) : 0;
            return (
              <motion.article key={c.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: i * 0.12 }} whileHover={{ y: -8 }} className="overflow-hidden rounded-xl bg-white shadow-[0_8px_30px_rgba(14,26,58,.08)]">
                <Media asset={c.image} tone={tone[c.accent]} className="h-44 w-full" />
                <div className="p-5">
                  <h3 className="text-sm font-bold leading-snug">{c.title}</h3>
                  {hasGoal ? (
                    <div className="mt-4 rounded-lg bg-cream p-3">
                      <div className="mb-1 text-right text-[10px] font-bold text-mute">{pct}%</div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
                        <motion.div className={`h-full rounded-full ${bar[c.accent]}`} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }} />
                      </div>
                      <div className="mt-2 flex justify-between text-[10px] text-mute"><span>Raised: {inr(c.raised)}</span><span>Goal: {inr(c.goal)}</span></div>
                    </div>
                  ) : (
                    <Link href="/donations" className="mt-4 block rounded-lg bg-cream p-3 text-center text-[11px] font-bold text-ink transition hover:bg-brand hover:text-white">
                      Support This Cause →
                    </Link>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
