"use client";
import Media, { type Tone } from "../ui/Media";
import { useGsap, gsap } from "../hooks/useGsap";
import type { GalleryItem } from "@/lib/types";

const tones: Tone[] = ["warm", "teal", "sand", "rose", "warm", "sand"];

export default function Gallery({ items }: { items: GalleryItem[] }) {
  const root = useGsap<HTMLElement>(() => {
    gsap.from(".g-tile", { scaleY: 0.6, opacity: 0, transformOrigin: "bottom", duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 85%" } });
    gsap.utils.toArray<HTMLElement>(".g-inner").forEach((el, i) => {
      gsap.fromTo(el, { xPercent: i % 2 ? -6 : 6 }, { xPercent: i % 2 ? 6 : -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
  return (
    <section ref={root} id="gallery" className="overflow-hidden">
      <div className="flex h-36 md:h-52">
        {items.map((g, i) => (
          <div key={g.id} className="g-tile relative flex-1 overflow-hidden">
            <div className="g-inner absolute -inset-x-[8%] inset-y-0"><Media asset={g.image} tone={tones[i % tones.length]} sizes="20vw" className="absolute inset-0" /></div>
          </div>
        ))}
      </div>
    </section>
  );
}
