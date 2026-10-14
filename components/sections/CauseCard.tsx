"use client";
import Link from "next/link";
import Media, { type Tone } from "../ui/Media";
import { Reveal } from "../ui/Reveal";
import type { Accent, CauseProgram } from "@/lib/types";

const bar: Record<Accent, string> = {
  brand: "bg-brand",
  teal: "bg-[#1aa37a]",
  rose: "bg-[#e5484d]",
  forest: "bg-forest",
};
const tone: Record<Accent, Tone> = { brand: "warm", teal: "teal", rose: "rose", forest: "sand" };

/** Cause/program card — /causes index aur detail page dono me use hoti hai. */
export default function CauseCard({
  program,
  index = 0,
  compact = false,
}: {
  program: CauseProgram;
  index?: number;
  compact?: boolean;
}) {
  return (
    <Reveal delay={index * 0.08}>
      <Link
        href={`/causes/${program.slug}`}
        className="group block overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(14,26,58,.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_44px_rgba(14,26,58,.16)]"
      >
        <div className="relative overflow-hidden">
          <Media
            asset={program.image}
            tone={tone[program.accent]}
            sizes="(min-width:768px) 33vw, 100vw"
            className={`w-full ${compact ? "h-28" : "h-44"}`}
          />
          <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-extrabold text-white ${bar[program.accent]}`}>
            {program.navLabel}
          </span>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand">{program.eyebrow}</p>
          <h3
            className={`mt-1 font-extrabold leading-snug transition-colors group-hover:text-brand ${
              compact ? "text-sm" : "text-base"
            }`}
          >
            {program.title}
          </h3>
          {!compact && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-mute">{program.intro}</p>}
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-brand">
            Read More <span aria-hidden>→</span>
          </span>
        </div>
      </Link>
    </Reveal>
  );
}
