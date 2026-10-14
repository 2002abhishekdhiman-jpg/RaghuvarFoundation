"use client";
import Link from "next/link";
import { Reveal } from "./Reveal";

type Action = { label: string; href: string };

/** Har inner page ke end me aane wala animated CTA band. */
export default function CtaBand({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text: string;
  primary?: Action;
  secondary?: Action;
}) {
  const p = primary ?? { label: "Donate Now", href: "/donations" };
  return (
    <section className="bg-forest py-14 text-center text-white md:py-16">
      <Reveal className="wrap">
        <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-snug md:text-3xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80">{text}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href={p.href} className="btn-brand">
            {p.label}
          </Link>
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-xs font-bold text-white transition hover:bg-white hover:text-forest"
            >
              {secondary.label}
            </Link>
          )}
        </div>
      </Reveal>
    </section>
  );
}
