"use client";
import { motion } from "framer-motion";
import Media from "../ui/Media";
import Heading from "../ui/Heading";
import type { Volunteer } from "@/lib/types";

export default function Volunteers({ items }: { items: Volunteer[] }) {
  return (
    <section id="volunteers" className="pb-16">
      <div className="wrap">
        <Heading eyebrow="Our Team" title="Meet Our Volunteer Behind the Success Story" />
        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-8 md:grid-cols-4">
          {items.map((v, i) => (
            <motion.div key={v.id} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 120, damping: 14, delay: i * 0.1 }} whileHover={{ y: -6 }} className="text-center">
              <Media asset={v.image} tone="sand" sizes="96px" className="mx-auto h-24 w-24 rounded-full ring-4 ring-cream" />
              <h3 className="mt-3 text-sm font-bold">{v.name}</h3>
              <p className="text-[11px] text-mute">{v.role}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
