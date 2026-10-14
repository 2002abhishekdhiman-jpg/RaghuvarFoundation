import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import About from "@/components/sections/About";
import Volunteers from "@/components/sections/Volunteers";
import Testimonials from "@/components/sections/Testimonials";
import DonateBanner from "@/components/sections/DonateBanner";
import { Reveal } from "@/components/ui/Reveal";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getHomeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us | Raghuvar Foundation",
  description:
    "Learn who we are, our mission, vision and values — and the people behind Raghuvar Foundation's education, food and care programs.",
};

const PILLAR_ICONS: IconName[] = ["target", "eye", "shield"];

export default async function AboutPage() {
  const c = await getHomeContent();
  const p = c.pages.about;
  return (
    <>
      <PageHero
        eyebrow={p.eyebrow}
        title={p.title}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <About about={c.about} stats={c.stats} phone={c.site.phone} />

      <section className="bg-cream py-14 md:py-16">
        <div className="wrap grid gap-6 md:grid-cols-3">
          {p.pillars.map((pillar, i) => (
            <Reveal key={pillar.title || i} delay={i * 0.1}>
              <article className="h-full rounded-2xl bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.07)]">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/10 text-brand">
                  <Icon name={PILLAR_ICONS[i] ?? "target"} size={24} />
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{pillar.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <Volunteers items={c.volunteers} />
      <Testimonials items={c.testimonials} />
      <DonateBanner title={c.donate.title} cta={c.donate.ctaLabel} />
    </>
  );
}
