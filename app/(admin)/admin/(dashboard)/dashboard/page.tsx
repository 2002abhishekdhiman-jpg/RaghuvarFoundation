"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/lib/services/dashboard.service";
import { qk } from "@/lib/query/keys";
import { ApiError } from "@/lib/api-client";
import { useAdminUser } from "@/components/admin/AuthProvider";
import AdminIcon, { type AdminIconName } from "@/components/admin/AdminIcon";
import { ErrorState } from "@/components/admin/ui";
import type { DashboardData } from "@/lib/types/backend";

/** Chart bundle initial admin bundle me nahi — sirf dashboard par load. */
const DonationOverview = dynamic(() => import("@/components/admin/dashboard/DonationOverview"), {
  ssr: false,
  loading: () => <div className="shimmer h-96 rounded-2xl bg-black/5" />,
});

const ease = [0.22, 1, 0.36, 1] as const;
const inr = (n: number | string) => `₹${Number(n).toLocaleString("en-IN")}`;

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shimmer h-28 rounded-2xl bg-black/5" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="shimmer h-80 rounded-2xl bg-black/5 lg:col-span-2" />
        <div className="shimmer h-80 rounded-2xl bg-black/5" />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, can } = useAdminUser();

  // Hydration guard: persisted sessionStorage cache layout ke effect me restore
  // hota hai, aur suspended page segment uske BAAD hydrate hota hai — tab tak
  // cache me data aa chuka hota tha jo server HTML (skeleton) se match nahi
  // karta tha. Mounted flag se pehla client render hamesha server ke barabar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { data: res, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: qk.dashboard(user?.data_scope),
    queryFn: () => dashboardService.get(),
    meta: { persist: true },
    staleTime: 2 * 60_000,
  });

  const data = res?.data;

  const errMsg = useMemo(
    () => (error instanceof ApiError ? error.message : "Failed to load dashboard. Is the backend running?"),
    [error],
  );

  if (!mounted || isPending) return <DashboardSkeleton />;

  if (isError) {
    return <ErrorState message={errMsg} onRetry={() => refetch()} />;
  }

  const cards: { label: string; value: string; icon: AdminIconName; accent?: boolean; hint?: string; tone?: "brand" | "forest" | "ink" }[] = [];
  if (data?.donations) {
    cards.push(
      { label: "Total Donations", value: inr(data.donations.total_amount), icon: "donation", accent: true, tone: "brand", hint: `${data.donations.total.toLocaleString("en-IN")} donations` },
      { label: "This Month", value: inr(data.donations.this_month_amount), icon: "chart", tone: "forest", hint: "raised in current month" },
      { label: "One-time / Monthly", value: `${data.donations.one_time} / ${data.donations.monthly}`, icon: "transaction", tone: "ink", hint: "donation split" },
    );
  }
  if (data?.volunteers) {
    cards.push({ label: "Volunteers", value: String(data.volunteers.total), icon: "volunteer", tone: "forest", hint: data.volunteers.pending ? `${data.volunteers.pending} pending review` : "all reviewed" });
  }
  if (data?.campaigns) {
    cards.push({ label: "Active Campaigns", value: String(data.campaigns.active), icon: "campaign", tone: "brand", hint: "published now" });
  }
  if (data?.fundraisers_pending !== undefined) {
    cards.push({ label: "Pending Fundraisers", value: String(data.fundraisers_pending), icon: "fundraiser", tone: "ink", hint: data.fundraisers_pending ? "awaiting approval" : "all clear" });
  }
  if (data?.support_requests_pending !== undefined) {
    cards.push({ label: "Pending Support", value: String(data.support_requests_pending), icon: "support", tone: "forest", hint: data.support_requests_pending ? "needs response" : "all clear" });
  }

  const TONES = {
    brand: { chip: "bg-brand/15 text-brand group-hover:bg-brand group-hover:text-white", bar: "bg-brand", value: "text-brand" },
    forest: { chip: "bg-forest/12 text-forest group-hover:bg-forest group-hover:text-white", bar: "bg-forest", value: "text-forest" },
    ink: { chip: "bg-ink/10 text-ink group-hover:bg-ink group-hover:text-white", bar: "bg-ink", value: "text-ink" },
  } as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold sm:text-2xl">Welcome back, {data?.user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-xs text-mute">
            {data?.user.role ?? ""} {data?.user.branch ? `· ${data.user.branch}` : ""} · scope: {data?.user.data_scope}
          </p>
        </div>
        {isFetching && (
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold text-brand">Updating…</span>
        )}
      </div>

      {/* Stat cards — 420px se hi 2-col (360 px par single, cramped nahi) */}
      <div className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {cards.map((c, i) => {
          const tone = TONES[c.tone ?? "brand"];
          return (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(i, 7) * 0.05, ease }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_8px_30px_rgba(14,26,58,.06)] transition-shadow sm:p-5 hover:shadow-[0_16px_44px_rgba(14,26,58,.12)]"
            >
              {/* Top accent line */}
              <span className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`} aria-hidden />
              {/* Soft corner glow on hover */}
              <span
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                aria-hidden
              />
              <div className="relative flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-mute">{c.label}</p>
                  <p className={`mt-2 truncate text-xl font-extrabold tracking-tight sm:text-2xl ${c.accent ? tone.value : "text-ink"}`}>
                    {c.value}
                  </p>
                  {c.hint && <p className="mt-1 text-[11px] font-semibold text-mute">{c.hint}</p>}
                </div>
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:scale-105 sm:h-11 sm:w-11 sm:rounded-2xl ${tone.chip}`}
                >
                  <AdminIcon name={c.icon} size={19} />
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Donation overview graph (donations.view ke bina render hi nahi) */}
      {can("donations.view") && <DonationOverview />}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Campaign performance */}
        {data?.campaigns && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
            <h2 className="text-sm font-extrabold">Campaign Performance</h2>
            <ul className="mt-4 space-y-3">
              {data.campaigns.performance.length === 0 && <p className="text-xs text-mute">No published campaigns yet.</p>}
              {data.campaigns.performance.map((c) => {
                const pct = Math.min(100, Math.round((Number(c.raised_amount) / Math.max(Number(c.goal_amount), 1)) * 100));
                return (
                  <li key={c.id}>
                    <div className="flex justify-between text-xs font-bold">
                      <span className="truncate pr-3">{c.title}</span>
                      <span className="text-mute">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease }}
                        className="h-full rounded-full bg-forest"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Upcoming events */}
        {data?.upcoming_events && data.upcoming_events.length > 0 && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
            <h2 className="text-sm font-extrabold">Upcoming Events</h2>
            <ul className="mt-4 divide-y divide-black/5">
              {data.upcoming_events.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 py-2.5 text-xs">
                  <span className="min-w-0">
                    <b className="block truncate">{e.title}</b>
                    <span className="text-mute">{e.venue ?? "Venue TBA"}</span>
                  </span>
                  <span className="shrink-0 font-bold text-mute">
                    {e.start_at
                      ? new Date(e.start_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                      : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Recent activity */}
        {data?.recent_activity && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5 lg:col-span-2">
            <h2 className="text-sm font-extrabold">Recent Activity</h2>
            <ul className="mt-4 divide-y divide-black/5">
              {data.recent_activity.map((a) => (
                <li key={a.id} className="flex flex-col gap-0.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="min-w-0 truncate">
                    <b>{a.user?.name ?? "System"}</b>{" "}
                    <span className="text-mute">
                      {a.description ?? `${a.action} · ${a.module}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-mute sm:text-right">{new Date(a.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Recent donations + contact submissions — super admin visibility */}
      <div className="grid gap-6 lg:grid-cols-2">
        {data?.recent_donations && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5 shadow-[0_8px_30px_rgba(14,26,58,.06)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold">Recent Donations</h2>
              <a href="/admin/donations" className="text-[11px] font-bold text-brand hover:underline">
                View all →
              </a>
            </div>
            {data.recent_donations.length === 0 ? (
              <p className="mt-4 text-xs text-mute">No donations yet. They will appear here the moment someone donates.</p>
            ) : (
              <ul className="mt-4 divide-y divide-black/5">
                {data.recent_donations.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">
                        {d.donor_name}{' '}
                        {d.donation_type === "monthly" && (
                          <span className="ml-1 rounded-full bg-forest/10 px-1.5 py-0.5 text-[9px] font-extrabold text-forest">
                            MONTHLY
                          </span>
                        )}
                      </p>
                      <p className="truncate text-mute">
                        {d.cause ?? "Where needed most"} · {d.donation_number}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-extrabold text-brand">{inr(d.amount)}</p>
                      <span
                        className={`text-[10px] font-bold ${
                          d.payment_status === "success"
                            ? "text-forest"
                            : d.payment_status === "pending"
                              ? "text-mute"
                              : "text-danger-dark"
                        }`}
                      >
                        {d.payment_status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {data?.recent_contact_messages && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5 shadow-[0_8px_30px_rgba(14,26,58,.06)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold">
                Contact Submissions
                {(data.contact_messages_new ?? 0) > 0 && (
                  <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {data.contact_messages_new} new
                  </span>
                )}
              </h2>
              <a href="/admin/contact-messages" className="text-[11px] font-bold text-brand hover:underline">
                View all →
              </a>
            </div>
            {data.recent_contact_messages.length === 0 ? (
              <p className="mt-4 text-xs text-mute">No form submissions yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-black/5">
                {data.recent_contact_messages.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">
                        {m.name}
                        {m.status === "new" && (
                          <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand align-middle" aria-label="unread" />
                        )}
                      </p>
                      <p className="truncate text-mute">
                        {m.subject ?? "General"} · {m.email}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] text-mute">
                      {new Date(m.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
