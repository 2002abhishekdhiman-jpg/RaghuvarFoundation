"use client";
import Link from "next/link";
import { useGsap, gsap } from "../hooks/useGsap";

const hearts = [[8, 20, 34], [22, 70, 22], [78, 15, 28], [90, 60, 38], [50, 80, 18]];

export default function DonateBanner({ title, cta }: { title: string; cta: string }) {
  const root = useGsap<HTMLElement>(() => {
    gsap.to(".heart", { y: -14, rotate: 8, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.3, from: "random" } });
    gsap.from(".donate-copy > *", { y: 30, opacity: 0, stagger: 0.12, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 80%" } });
  });
  return (
    <section ref={root} id="donate" className="relative overflow-hidden bg-forest py-16 text-center text-white">
      {hearts.map(([x, y, s], i) => (
        <svg key={i} aria-hidden className="heart absolute text-white/10" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s }} viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" /></svg>
      ))}
      <div className="donate-copy wrap relative">
        <h2 className="mx-auto max-w-lg text-2xl font-extrabold leading-snug md:text-3xl">{title}</h2>
        <Link href="/donations" className="btn-brand mt-6">{cta}</Link>
      </div>
    </section>
  );
}
