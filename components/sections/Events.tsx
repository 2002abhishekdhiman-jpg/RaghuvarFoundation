"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Media, { type Tone } from "../ui/Media";
import Heading from "../ui/Heading";
import type { EventItem } from "@/lib/types";

const tones: Tone[] = ["warm", "teal", "rose"];
const badge = ["bg-forest", "bg-[#1aa37a]", "bg-[#e5484d]"];

export default function Events({ events }: { events: EventItem[] }) {
  return (
    <section id="events" className="py-16">
      <div className="wrap">
        <Heading eyebrow="Let's Help Together" title="Join Our Upcoming Events" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {events.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: i * 0.12 }} whileHover="hover">
              <Link href={`/events/${e.slug}`} className="group relative block h-72 overflow-hidden rounded-2xl">
              <motion.div className="absolute inset-0" variants={{ hover: { scale: 1.07 } }} transition={{ duration: 0.6 }}>
                <Media asset={e.image} tone={tones[i % 3]} className="absolute inset-0" />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <span className="absolute right-4 top-0 rounded-b-lg bg-brand px-3 py-2 text-center text-xs font-extrabold leading-tight text-white">{e.day}<br />{e.month}</span>
              <span className={`absolute left-4 top-4 rounded px-2 py-1 text-[10px] font-bold text-white ${badge[i % 3]}`}>{e.badge}</span>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <h3 className="text-base font-extrabold leading-snug">{e.title}</h3>
                <p className="mt-2 text-[11px] opacity-90">{e.time} &nbsp;•&nbsp; {e.location}</p>
              </div>
            </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
