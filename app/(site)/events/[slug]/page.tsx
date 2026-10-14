import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/ui/PageHero";
import CtaBand from "@/components/ui/CtaBand";
import Media from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { ApiError } from "@/lib/api-client";
import { publicService } from "@/lib/services/dashboard.service";
import { toAsset } from "@/lib/content";
import type { ApiEvent } from "@/lib/types/backend";

/** Event big view — card click par khulta hai. 60 s ISR. */
export const revalidate = 60;

async function getEvent(slug: string): Promise<ApiEvent | null> {
  try {
    const res = await publicService.event(slug);
    return res.data ?? null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err; // backend down → error page (fake 404 nahi)
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event Not Found | Raghuvar Foundation" };
  return {
    title: `${event.title} | Raghuvar Foundation`,
    description: event.description ?? undefined,
  };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const start = event.start_at ? new Date(event.start_at) : null;
  const end = event.end_at ? new Date(event.end_at) : null;
  const dateLabel = start
    ? start.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const timeLabel = start
    ? start.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    : null;
  const endTimeLabel = end
    ? end.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    : null;
  const paragraphs = (event.description ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow={event.badge ?? "Upcoming Event"}
        title={event.title}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Events", href: "/events" },
          { label: "Event" },
        ]}
      />

      <section className="py-14 md:py-16">
        <div className="wrap grid items-start gap-10 md:grid-cols-2">
          <Reveal>
            <Media
              asset={toAsset(event.image, event.title)}
              className="h-64 w-full rounded-3xl md:h-96"
            />
          </Reveal>

          <Reveal>
            {/* Details card */}
            <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-[0_8px_30px_rgba(14,26,58,.08)]">
              {event.badge && (
                <span className="inline-block rounded bg-forest px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  {event.badge}
                </span>
              )}

              <dl className="mt-4 space-y-3 text-sm">
                {dateLabel && (
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-mute">Date</dt>
                    <dd className="font-semibold text-ink">{dateLabel}</dd>
                  </div>
                )}
                {timeLabel && (
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-mute">Time</dt>
                    <dd className="font-semibold text-ink">
                      {timeLabel}
                      {endTimeLabel && ` – ${endTimeLabel}`}
                    </dd>
                  </div>
                )}
                {event.venue && (
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-mute">Venue</dt>
                    <dd className="font-semibold text-ink">{event.venue}</dd>
                  </div>
                )}
                {event.address && (
                  <div className="flex gap-3">
                    <dt className="w-20 shrink-0 text-[11px] font-bold uppercase tracking-wider text-mute">Address</dt>
                    <dd className="text-mute">{event.address}</dd>
                  </div>
                )}
              </dl>

              {event.registration_required && (
                <p className="mt-4 rounded-xl bg-brand/10 px-4 py-3 text-xs font-bold text-ink">
                  Registration required — seats are limited. Tell us you&apos;re coming and we&apos;ll hold a spot.
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contact" className="btn-brand text-xs">
                  {event.registration_required ? "Register Now" : "Volunteer With Us"}
                </Link>
                <Link
                  href="/events"
                  className="rounded-full border border-black/10 px-5 py-2.5 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
                >
                  ← All Events
                </Link>
              </div>
            </div>
          </Reveal>

          {paragraphs.length > 0 && (
            <Reveal className="md:col-span-2">
              <div className="max-w-3xl">
                {paragraphs.map((p, i) => (
                  <p key={i} className="mt-4 text-sm leading-relaxed text-mute first:mt-0">
                    {p}
                  </p>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <CtaBand
        title="Want to host a drive with us?"
        text="Schools, offices and colony groups can partner with Raghuvar for food, book or cloth drives. Tell us your idea and we will plan it with you."
        primary={{ label: "Partner With Us", href: "/contact" }}
        secondary={{ label: "Donate Instead", href: "/donations" }}
      />
    </>
  );
}
