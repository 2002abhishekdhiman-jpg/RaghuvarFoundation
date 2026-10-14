"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Media from "../ui/Media";
import type { Testimonial } from "@/lib/types";

export default function Testimonials({ items }: { items: Testimonial[] }) {
  const [start, setStart] = useState(0);
  const [dir, setDir] = useState(1);
  const n = items.length;
  const visible = Array.from({ length: Math.min(3, n) }, (_, i) => items[(start + i) % n]);
  const go = (d: number) => { setDir(d); setStart((s) => (s + d + n) % n); };

  return (
    <section className="bg-cream py-16">
      <div className="wrap relative">
        <div className="grid gap-5 md:grid-cols-3">
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            {visible.map((t) => (
              <motion.figure key={t.id} layout custom={dir}
                initial={{ opacity: 0, x: dir * 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="rounded-xl bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.07)]">
                <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-brand text-lg font-extrabold leading-none text-white">“</span>
                <blockquote className="mt-4 text-xs leading-relaxed text-mute">{t.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Media asset={t.avatar} tone="sand" sizes="40px" className="h-10 w-10 rounded-full" />
                  <span className="text-xs"><b className="block text-ink">{t.name}</b><span className="text-mute">{t.role}</span></span>
                </figcaption>
              </motion.figure>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          {[-1, 1].map((d) => (
            <button key={d} onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"} className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow transition hover:bg-brand hover:text-white">{d < 0 ? "‹" : "›"}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
