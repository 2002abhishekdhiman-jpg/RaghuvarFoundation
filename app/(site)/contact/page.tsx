import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getHomeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us | Raghuvar Foundation",
  description: "Questions, partnerships or volunteering — reach the Raghuvar Foundation team by phone, email or message.",
};

const card = "rounded-2xl border border-black/5 bg-white p-5 shadow-[0_8px_30px_rgba(14,26,58,.07)] md:p-6";

export default async function ContactPage() {
  const c = await getHomeContent();

  const details: { icon: IconName; label: string; value: string; href?: string }[] = [
    { icon: "phone", label: "Call Us", value: c.site.phone, href: `tel:${c.site.phone}` },
    { icon: "mail", label: "Email", value: c.site.email, href: `mailto:${c.site.email}` },
    { icon: "pin", label: "Visit Us", value: c.site.address },
    { icon: "clock", label: "Office Hours", value: "Mon – Sat · 10:00 AM to 6:00 PM" },
  ];

  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="Contact Raghuvar Foundation"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="py-14 md:py-16">
        <div className="wrap grid items-start gap-8 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <Reveal>
              <h2 className="text-2xl font-extrabold md:text-3xl">Let&apos;s start a conversation.</h2>
              <p className="mt-3 text-sm leading-relaxed text-mute">
                Whether you want to volunteer, partner your company, or simply know where your donation goes — we are
                here to help.
              </p>
            </Reveal>

            {details.map((d, i) => (
              <Reveal key={d.label} delay={0.08 * i}>
                <div className={`${card} flex items-start gap-4 transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(14,26,58,.12)]`}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Icon name={d.icon} size={22} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-brand">{d.label}</span>
                    {d.href ? (
                      <a href={d.href} className="mt-0.5 block break-words text-sm font-bold text-ink hover:text-brand">
                        {d.value}
                      </a>
                    ) : (
                      <span className="mt-0.5 block break-words text-sm font-bold text-ink">{d.value}</span>
                    )}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15} className="lg:col-span-3">
            <ContactForm />
          </Reveal>
        </div>
      </section>

      <section className="pb-16">
        <div className="wrap">
          <Reveal className="overflow-hidden rounded-3xl bg-cream p-8 text-center md:p-12">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Find Us</p>
            <h2 className="mt-1 text-2xl font-extrabold">Our Head Office</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-mute">{c.site.address}</p>
            <div className="mt-6 grid h-48 place-items-center rounded-2xl border-2 border-dashed border-black/10 bg-white/60">
              <span className="text-xs font-semibold text-mute">Map loading here…</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
