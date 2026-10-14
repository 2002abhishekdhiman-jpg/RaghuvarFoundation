import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import DonationForm from "@/components/forms/DonationForm";
import { Reveal } from "@/components/ui/Reveal";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getCausePrograms, getCauseProgram, getHomeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Donate | Raghuvar Foundation",
  description:
    "Give once or monthly — 100% transparent, 80G tax exempt donations for education, food, elders, orphanage and gaushala.",
};

const trust: { icon: IconName; title: string; text: string }[] = [
  { icon: "receipt", title: "80G Tax Receipt", text: "Every donation gets an instant certificate for your records." },
  { icon: "search", title: "100% Transparent", text: "Quarterly reports show exactly which program your money funded." },
  { icon: "lock", title: "Secure Payments", text: "Cards, UPI and netbanking — encrypted end-to-end." },
  { icon: "pause", title: "Flexible Giving", text: "Pause or cancel a monthly gift any time, no questions asked." },
];

/** Cause card ke liye slug → icon. */
const causeIcon: Record<string, IconName> = { education: "book", food: "bowl", gaushala: "cow" };

const inr = (n: number) => n.toLocaleString("en-IN");

export default async function DonationsPage() {
  const [programs, donation, c] = await Promise.all([
    getCausePrograms(),
    getCauseProgram("donation"),
    getHomeContent(),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Donate"
        title="Your Generosity Changes a Life"
        crumbs={[{ label: "Home", href: "/" }, { label: "Donation" }]}
      />

      <section className="py-14 md:py-16">
        <div className="wrap grid items-start gap-8 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <DonationForm causes={programs.map((p) => ({ slug: p.slug, label: p.navLabel }))} />
          </Reveal>

          <div className="space-y-6 lg:col-span-2">
            <Reveal delay={0.1}>
              <h2 className="text-2xl font-extrabold md:text-3xl">Why give with Raghuvar?</h2>
              <p className="mt-3 text-sm leading-relaxed text-mute">
                We are a registered trust with {inr(8500)}+ donors and twelve years of audited accounts. Here is what
                you get along with our thanks.
              </p>
            </Reveal>

            {trust.map((t, i) => (
              <Reveal key={t.title} delay={0.08 * i}>
                <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_8px_30px_rgba(14,26,58,.07)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(14,26,58,.12)] md:p-6">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest/10 text-forest">
                      <Icon name={t.icon} size={22} />
                    </span>
                    <span>
                      <span className="block text-sm font-extrabold">{t.title}</span>
                      <span className="mt-1.5 block text-xs leading-relaxed text-mute">{t.text}</span>
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.35}>
              <div className="rounded-2xl bg-cream p-5">
                <p className="text-xs leading-relaxed text-mute">
                  Prefer to talk first? Our team is happy to walk you through programs, site visits and corporate
                  matching.
                </p>
                <Link href="/contact" className="mt-3 inline-block text-xs font-extrabold text-brand hover:underline">
                  Contact our team →
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {donation && (
        <section className="bg-cream py-12">
          <div className="wrap grid gap-8 text-center sm:grid-cols-3">
            {donation.stats.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.1}>
                <p className="text-4xl font-extrabold text-brand">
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

      <section className="py-14">
        <div className="wrap grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {programs.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <Link
                href={`/causes/${p.slug}`}
                className="group flex h-full items-start gap-4 rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgba(14,26,58,.07)] transition hover:-translate-y-1"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <Icon name={causeIcon[p.slug] ?? "heart"} size={22} />
                </span>
                <span>
                  <span className="block text-sm font-extrabold group-hover:text-brand">{p.navLabel}</span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-mute">{p.intro}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-forest py-14 text-center text-white">
        <Reveal className="wrap">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-snug md:text-3xl">{c.donate.title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">
            One-time or monthly — every rupee is receipted, tracked and put to work.
          </p>
        </Reveal>
      </section>
    </>
  );
}
