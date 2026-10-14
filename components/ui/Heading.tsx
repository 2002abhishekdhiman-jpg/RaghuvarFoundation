"use client";
import { motion } from "framer-motion";

export default function Heading({ eyebrow, title, className = "text-center" }: { eyebrow: string; title: string; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
      <p className="text-xs font-bold text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">{title}</h2>
    </motion.div>
  );
}
