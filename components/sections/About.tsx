"use client";
import Link from "next/link";
import Media from "../ui/Media";
import { useGsap, gsap } from "../hooks/useGsap";
import type { HomeContent } from "@/lib/types";

const positions = ["20% 50%", "50% 50%", "80% 50%"];

export default function About({ about, stats, phone }: { about: HomeContent["about"]; stats: HomeContent["stats"]; phone: string }) {
  const root = useGsap<HTMLElement>(() => {
    gsap.from(".capsule", { y: 90, opacity: 0, rotate: 8, duration: 1, stagger: 0.16, ease: "power3.out", scrollTrigger: { trigger: ".capsules", start: "top 80%" } });
    gsap.from(".about-copy > *", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".about-copy", start: "top 80%" } });
    gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count); const o = { v: 0 };
      el.textContent = "0";
      gsap.to(o, { v: end, duration: 2.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("en-IN"); } });
    });
  });
  return (
    <section ref={root} id="pages" className="py-16 md:py-20">
      <div className="wrap grid items-center gap-10 md:grid-cols-2">
        <div className="capsules relative mx-auto h-[340px] w-full max-w-[420px]">
          {positions.map((p, i) => (
            <div key={i} className="capsule absolute top-0 h-[330px] w-[120px] rotate-[24deg] overflow-hidden rounded-full shadow-lg" style={{ left: `${i * 100}px` }}>
              <div className="absolute inset-0 -rotate-[24deg] scale-[1.9]"><Media asset={about.image} tone={i === 1 ? "warm" : "sand"} position={p} sizes="200px" className="absolute inset-0" /></div>
            </div>
          ))}
        </div>
        <div className="about-copy">
          <p className="text-xs font-bold text-brand">{about.eyebrow}</p>
          <h2 className="mt-1 text-3xl font-extrabold md:text-4xl">{about.title}</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-mute">{about.text}</p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link href="/causes" className="btn-brand">{about.ctaLabel}</Link>
            <p className="text-xs text-mute">Call Us:<br /><span className="text-sm font-bold text-ink">{phone}</span></p>
          </div>
        </div>
      </div>
      <div className="wrap mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.id} className="flex items-center justify-center gap-3">
            <span className="text-4xl font-extrabold">{s.prefix}<span data-count={s.value}>{s.value}</span>{s.suffix}</span>
            <span className="text-xs leading-tight text-mute">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
