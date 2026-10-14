"use client";
import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import Media from "../ui/Media";
import { useGsap, gsap } from "../hooks/useGsap";
import type { HomeContent } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } };
const item: Variants = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

/** Slide change interval (ms) — smooth crossfade ke saath. */
const SLIDE_MS = 2000;

export default function Hero({ data }: { data: HomeContent["hero"] }) {
  // Carousel slides: admin ne multiple images di hain to wahi, warna single hero image.
  const slides = data.images.length > 0 ? data.images : [data.image];
  const slideCount = slides.length;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slideCount <= 1) return;
    // Slide index ko count se mod-te hain — images set change ho to bhi safe.
    setActive((i) => (i >= slideCount ? 0 : i));
    const t = setInterval(() => setActive((i) => (i + 1) % slideCount), SLIDE_MS);
    return () => clearInterval(t);
  }, [slideCount]);

  const root = useGsap<HTMLElement>(() => {
    gsap.to(".hero-bg", { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} id="home" className="relative flex min-h-[460px] items-center overflow-hidden bg-ink text-white md:min-h-[560px]">
      <div className="hero-bg absolute inset-x-0 -top-16 -bottom-16">
        {/* Saare slides stack me — ek hi waqt par sirf active opaque hai (2 s crossfade). */}
        {slides.map((asset, i) => (
          <div
            key={`${i}-${asset?.url ?? "empty"}`}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}
          >
            <Media asset={asset} tone="dusk" priority={i === 0} sizes="100vw" className="absolute inset-0" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
      <motion.div variants={list} initial="hidden" animate="show" className="wrap relative w-full">
        <div className="max-w-lg">
          <motion.p variants={item} className="text-sm font-semibold">{data.eyebrow}</motion.p>
          <motion.h1 variants={item} className="mt-2 text-4xl font-extrabold leading-tight md:text-5xl">{data.title}</motion.h1>
          <motion.div variants={item} className="mt-7 flex items-center gap-4">
            <a href={data.ctaHref} className="btn-brand">{data.ctaLabel}</a>
            <div className="flex -space-x-2">
              {data.team.map((t) => <Media key={t.id} asset={t.image} tone="sand" sizes="32px" className="h-8 w-8 rounded-full ring-2 ring-white" />)}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Slide dots — 1 image hone par hidden */}
      {slideCount > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2" role="tablist" aria-label="Hero slides">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-brand" : "w-1.5 bg-white/45 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
