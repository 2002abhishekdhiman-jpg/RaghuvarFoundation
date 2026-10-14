"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Media, { type Tone } from "../ui/Media";
import Heading from "../ui/Heading";
import type { Article } from "@/lib/types";

const tones: Tone[] = ["sand", "warm", "teal"];

export default function News({ items, partners }: { items: Article[]; partners: string[] }) {
  return (
    <section id="blog" className="py-16">
      <div className="wrap">
        <Heading eyebrow="Our Blog" title="Our Latest News and Articles" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((a, i) => (
            <motion.article key={a.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: i * 0.12 }} whileHover={{ y: -6 }} className="overflow-hidden rounded-xl bg-white shadow-[0_8px_30px_rgba(14,26,58,.08)]">
              <Media asset={a.image} tone={tones[i % 3]} className="h-40 w-full" />
              <div className="p-5">
                <p className="text-[11px] text-mute">
                  {a.author} &nbsp;•&nbsp; {a.date}
                  {a.comments != null && <> &nbsp;•&nbsp; {a.comments} comments</>}
                </p>
                <h3 className="mt-2 text-sm font-bold leading-snug">{a.title}</h3>
                {a.excerpt && <p className="mt-1.5 line-clamp-2 text-xs text-mute">{a.excerpt}</p>}
                <Link href={`/blog/${a.slug}`} className="mt-3 inline-block text-xs font-bold text-brand hover:underline">Read More</Link>
              </div>
            </motion.article>
          ))}
        </div>
        <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-bold text-mute/60">
          {partners.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
    </section>
  );
}
