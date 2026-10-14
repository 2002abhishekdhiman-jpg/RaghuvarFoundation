import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import CauseCard from "@/components/sections/CauseCard";
import Causes from "@/components/sections/Causes";
import DonateBanner from "@/components/sections/DonateBanner";
import { Reveal } from "@/components/ui/Reveal";
import { getHomeContent, getPrograms } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Causes | Raghuvar Foundation",
  description:
    "Education, old age home, orphanage, food, donation and gaushala — pick the cause closest to your heart and change a life today.",
};

export default async function CausesPage() {
  const [programs, c] = await Promise.all([getPrograms(), getHomeContent()]);
  return (
    <>
      <PageHero
        eyebrow="Our Causes"
        title="Ways You Can Make a Difference"
        crumbs={[{ label: "Home", href: "/" }, { label: "Causes" }]}
      />

      <section className="py-14 md:py-16">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm leading-relaxed text-mute">
              Six focused programs, one promise — every contribution reaches the people it was meant for. Choose a
              cause, see the plan behind it, and give with confidence.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p, i) => (
              <CauseCard key={p.slug} program={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      <Causes causes={c.causes} />
      <DonateBanner title={c.donate.title} cta={c.donate.ctaLabel} />
    </>
  );
}
