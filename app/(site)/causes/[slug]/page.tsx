import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/ui/PageHero";
import CauseCard from "@/components/sections/CauseCard";
import DonateBanner from "@/components/sections/DonateBanner";
import Heading from "@/components/ui/Heading";
import Media, { type Tone } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { getCausePrograms, getHomeContent, getProgram, getPrograms } from "@/lib/content";
import type { Accent } from "@/lib/types";

const accentText: Record<Accent, string> = {
  brand: "text-brand",
  teal: "text-[#1aa37a]",
  rose: "text-[#e5484d]",
  forest: "text-forest",
};
const accentBg: Record<Accent, string> = {
  brand: "bg-brand",
  teal: "bg-[#1aa37a]",
  rose: "bg-[#e5484d]",
  forest: "bg-forest",
};
const accentSoft: Record<Accent, string> = {
  brand: "bg-brand/10",
  teal: "bg-[#1aa37a]/10",
  rose: "bg-[#e5484d]/10",
  forest: "bg-forest/10",
};
const tone: Record<Accent, Tone> = { brand: "warm", teal: "teal", rose: "rose", forest: "sand" };

/** DB programs (backend na ho to static fallback) — baaki slugs request par chalte hain. */
export async function generateStaticParams() {
  const programs = await getPrograms();
  return programs.map((p) => ({ slug: p.slug }));
}

/** Admin edit site par 60 s me reflect ho jaye. */
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) return { title: "Cause Not Found | Raghuvar Foundation" };
  return { title: `${program.navLabel} | Raghuvar Foundation`, description: program.intro };
}

const inr = (n: number) => n.toLocaleString("en-IN");

export default async function CauseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) notFound();

  const [programs, c] = await Promise.all([getPrograms(), getHomeContent()]);
  const others = programs.filter((p) => p.slug !== program.slug);
  const head = program.stats[0];

  return (
    <>
      <PageHero
        eyebrow={program.eyebrow}
        title={program.title}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Causes", href: "/causes" },
          { label: program.navLabel },
        ]}
      />

      {/* Intro + image */}
      <section className="py-14 md:py-16">
        <div className="wrap grid items-center gap-10 md:grid-cols-2">
          <Reveal className="relative">
            <div className={`overflow-hidden rounded-3xl p-1.5 ${accentSoft[program.accent]}`}>
              <Media
                asset={program.image}
                tone={tone[program.accent]}
                sizes="(min-width:768px) 50vw, 100vw"
                className="h-64 w-full rounded-2xl md:h-80"
              />
            </div>
            {head && (
              <div className="absolute -bottom-6 right-4 rounded-2xl bg-white px-5 py-4 shadow-[0_14px_40px_rgba(14,26,58,.16)] md:right-8">
                <p className={`text-2xl font-extrabold ${accentText[program.accent]}`}>
                  {head.prefix}
                  {inr(head.value)}
                  {head.suffix}
                </p>
                <p className="text-[11px] font-semibold text-mute">{head.label}</p>
              </div>
            )}
          </Reveal>

          <Reveal delay={0.12}>
            <p className={`text-xs font-bold uppercase tracking-wider ${accentText[program.accent]}`}>
              {program.eyebrow}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">{program.title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-mute">{program.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/donations" className="btn-brand">
                Donate to this Cause
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-black/10 px-6 py-3 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
              >
                Talk to Our Team
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Points */}
      {program.points.length > 0 && (
      <section className="bg-cream py-14 md:py-16">
        <div className="wrap">
          <Heading eyebrow="What We Do" title="Where Your Support Goes" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {program.points.map((pt, i) => (
              <Reveal key={pt.id} delay={i * 0.08}>
                <article className="h-full rounded-2xl bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.07)]">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl text-base font-extrabold text-white ${accentBg[program.accent]}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 text-base font-extrabold">{pt.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{pt.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Stats */}
      {program.stats.length > 0 && (
      <section className="py-12">
        <div className="wrap grid gap-8 text-center sm:grid-cols-3">
          {program.stats.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.1}>
              <p className={`text-4xl font-extrabold ${accentText[program.accent]}`}>
                {s.prefix}
                {inr(s.value)}
                {s.suffix}
              </p>
              <p className="mt-1 text-xs font-semibold text-mute">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      {/* Other causes */}
      <section className="pb-16">
        <div className="wrap">
          <Heading eyebrow="Keep Exploring" title="Other Causes You Can Support" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p, i) => (
              <CauseCard key={p.slug} program={p} index={i} compact />
            ))}
          </div>
        </div>
      </section>

      <DonateBanner title={c.donate.title} cta={c.donate.ctaLabel} />
    </>
  );
}
