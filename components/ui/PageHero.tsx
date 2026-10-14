"use client";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const item: Variants = { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };

export type Crumb = { label: string; href?: string };

/** Har inner route ka animated hero + breadcrumb. */
export default function PageHero({ eyebrow, title, crumbs }: { eyebrow: string; title: string; crumbs: Crumb[] }) {
  return (
    <section className="relative overflow-hidden bg-ink py-16 text-white md:py-24">
      <div aria-hidden className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand/25 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-forest/50 blur-3xl" />
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(240,163,10,.20),transparent_60%)]"
      />
      <motion.div variants={list} initial="hidden" animate="show" className="wrap relative text-center">
        <motion.p variants={item} className="text-[11px] font-bold uppercase tracking-[0.28em] text-brand">
          {eyebrow}
        </motion.p>
        <motion.h1 variants={item} className="mx-auto mt-3 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">
          {title}
        </motion.h1>
        <motion.nav variants={item} aria-label="Breadcrumb" className="mt-5">
          <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-white/70">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && (
                  <span aria-hidden className="text-white/40">
                    /
                  </span>
                )}
                {c.href ? (
                  <Link href={c.href} className="transition-colors hover:text-brand">
                    {c.label}
                  </Link>
                ) : (
                  <span className="font-bold text-brand">{c.label}</span>
                )}
              </li>
            ))}
          </ul>
        </motion.nav>
      </motion.div>
    </section>
  );
}
