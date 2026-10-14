import { getHomeContent } from "@/lib/content";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Causes from "@/components/sections/Causes";
import Gallery from "@/components/sections/Gallery";
import Testimonials from "@/components/sections/Testimonials";
import Events from "@/components/sections/Events";
import Volunteers from "@/components/sections/Volunteers";
import DonateBanner from "@/components/sections/DonateBanner";
import News from "@/components/sections/News";

export default async function Home() {
  const c = await getHomeContent();
  return (
    <>
      <Hero data={c.hero} />
      <About about={c.about} stats={c.stats} phone={c.site.phone} />
      <Causes causes={c.causes} />
      <Gallery items={c.gallery} />
      <Testimonials items={c.testimonials} />
      <Events events={c.events} />
      <Volunteers items={c.volunteers} />
      <DonateBanner title={c.donate.title} cta={c.donate.ctaLabel} />
      <News items={c.news} partners={c.partners} />
    </>
  );
}
