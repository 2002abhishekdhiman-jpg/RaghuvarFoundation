import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Events from "@/components/sections/Events";
import Gallery from "@/components/sections/Gallery";
import CtaBand from "@/components/ui/CtaBand";
import { getEvents, getHomeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Events | Raghuvar Foundation",
  description: "Join our upcoming events, volunteering drives and community gatherings across the city.",
};

export default async function EventsPage() {
  const [c, events] = await Promise.all([getHomeContent(), getEvents(12)]);
  const p = c.pages.events;
  return (
    <>
      <PageHero
        eyebrow={p.eyebrow}
        title={p.title}
        crumbs={[{ label: "Home", href: "/" }, { label: "Events" }]}
      />
      <Events events={events} />
      <Gallery items={c.gallery} />
      <CtaBand
        title={p.ctaTitle}
        text={p.ctaText}
        primary={{ label: p.ctaPrimaryLabel, href: p.ctaPrimaryHref }}
        secondary={{ label: p.ctaSecondaryLabel, href: p.ctaSecondaryHref }}
      />
    </>
  );
}
