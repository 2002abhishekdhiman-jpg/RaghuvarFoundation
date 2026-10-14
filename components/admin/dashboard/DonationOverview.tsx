"use client";

/**
 * /admin/dashboard ka donation overview graph.
 * - Recharts AreaChart (brand amber) + previous-period dashed line
 * - Range / metric / compare / cause controls — sab URL query me
 *   (?range=30d&compare=1) taaki links shareable hon aur back/forward chale
 * - TanStack Query cache: repeat selections instant, staleTime 2 min
 * - Client-side CSV export (extra request nahi)
 * - Skeleton / empty / error / "Updating…" states
 *
 * Parent (dashboard page) sirf tab render karta hai jab user ko
 * donations.view permission ho — yahan dobara check kiya jata hai.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardService } from "@/lib/services/dashboard.service";
import { qk } from "@/lib/query/keys";
import { ApiError } from "@/lib/api-client";
import { inr, inrCompact, num, pct } from "@/lib/format";
import { useAdminUser } from "@/components/admin/AuthProvider";
import { Badge, Button, Card, ErrorState, Skeleton } from "@/components/admin/ui";
import type {
  DonationOverviewParams,
  DonationOverviewPoint,
  OverviewGroup,
  OverviewRange,
} from "@/lib/types/backend";

const BRAND = "#f0a30a";
const BRAND_DARK = "#d98f00";
const FOREST = "#0b5a48";
const INK = "#0e1a3a";
const DANGER = "#e5484d";
const MUTE = "#6b7280";

const RANGES: { value: OverviewRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "12m", label: "12M" },
  { value: "ytd", label: "YTD" },
  { value: "all", label: "All" },
];

const DONUT_COLORS = [BRAND, FOREST, INK, "#d98f00", "#4f86c6", "#a78bfa", "#f472b6", "#94a3b8"];

/** Chart panel ke labels — range.group (day/week/month) ke human readable naam. */
const GROUP_LABEL: Record<OverviewGroup, string> = { day: "Daily", week: "Weekly", month: "Monthly" };

/* Recharts formatter types (ValueType | undefined) ke saath compatible */
type TtValue = number | string | readonly (number | string)[] | undefined;
interface TtItem {
  payload?: { title?: string; one_time?: number; monthly?: number; [k: string]: unknown };
}

const causeFormatter = (value?: TtValue, _name?: unknown, item?: TtItem): [string, string] => [
  inr(Number(value ?? 0)),
  String(item?.payload?.title ?? ""),
];

const typeFormatter = (value?: TtValue, name?: unknown): [string, string] => [
  inr(Number(value ?? 0)),
  name === "one_time" ? "One-time" : "Monthly",
];

/* ---------------- count-up (reduced-motion aware) ---------------- */
function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setValue(from + (target - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

/* ---------------- tooltip (premium card: dark header + breakdown + delta) ---------------- */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-mute">{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  );
}

function ChartTooltip({ active, payload, label, metric, compare }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as DonationOverviewPoint;
  const isAmount = metric !== "count";
  const prev = p.previous_amount;
  const delta = prev > 0 ? ((p.amount - prev) / prev) * 100 : null;
  const showPrev = Boolean(compare) && payload.some((x: any) => x.dataKey === "previous_amount");

  return (
    <div className="min-w-[190px] overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_18px_46px_rgba(14,26,58,.22)]">
      <div className="flex items-center justify-between gap-3 bg-ink px-3 py-1.5">
        <span className="text-[11px] font-extrabold text-white">{label ?? p.label}</span>
        <span className="text-[9px] font-bold uppercase tracking-wider text-white/55">{p.period}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-[9px] font-extrabold uppercase tracking-wider text-mute">
          {isAmount ? "Amount raised" : "Donations"}
        </p>
        <p className="text-lg font-extrabold leading-tight tracking-tight text-brand">
          {isAmount ? inr(p.amount) : num(p.count)}
        </p>
        <div className="mt-2 space-y-1 text-[11px]">
          <Row label="Donations" value={num(p.count)} />
          {!isAmount && <Row label="Amount" value={inr(p.amount)} />}
          <Row label="One-time" value={inrCompact(p.one_time)} />
          <Row label="Monthly" value={inrCompact(p.monthly)} />
        </div>
        {showPrev && (
          <div
            className={`mt-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1 ${
              delta !== null && delta >= 0 ? "bg-forest/10" : "bg-danger/10"
            }`}
          >
            <span className="text-[10px] font-bold text-mute">Prev {inrCompact(prev)}</span>
            {delta !== null && (
              <span
                className={`text-[10px] font-extrabold ${delta >= 0 ? "text-forest" : "text-danger-dark"}`}
              >
                {delta >= 0 ? "▲" : "▼"} {pct(Math.abs(delta))}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- KPI card ---------------- */
function Kpi({ label, value, format, accent, pill }: {
  label: string;
  value: number;
  format: (n: number) => string;
  accent?: boolean;
  pill?: React.ReactNode;
}) {
  const animated = useCountUp(value);
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-black/5 bg-white p-4 shadow-[0_8px_30px_rgba(14,26,58,.06)] transition-shadow hover:shadow-[0_16px_44px_rgba(14,26,58,.12)]">
      <span className={`absolute inset-x-0 top-0 h-1 ${accent ? "bg-brand" : "bg-ink"}`} aria-hidden />
      <p className="text-[10px] font-bold uppercase tracking-wider text-mute">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <p className={`text-xl font-extrabold tracking-tight md:text-2xl ${accent ? "text-brand" : "text-ink"}`}>
          {format(animated)}
        </p>
        {pill}
      </div>
    </div>
  );
}

function toCsv(series: DonationOverviewPoint[]): string {
  const head = "period,label,amount,count,one_time,monthly,previous_amount";
  const rows = series.map((p) =>
    [p.period, `"${p.label}"`, p.amount, p.count, p.one_time, p.monthly, p.previous_amount].join(","),
  );
  return [head, ...rows].join("\n");
}

export default function DonationOverview() {
  const { can } = useAdminUser();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const range = (searchParams.get("range") as OverviewRange) || "30d";
  const compare = searchParams.get("compare") === "1";
  const causeId = searchParams.get("cause_id");
  const metric = searchParams.get("metric") === "count" ? "count" : "amount";

  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // Permission gate: donations.view nahi to kuch fetch hi mat karo
  const allowed = can("donations.view");

  const params: DonationOverviewParams = {
    range,
    compare: compare ? 1 : 0,
    ...(causeId ? { cause_id: Number(causeId) } : {}),
    ...(range === "custom" && customFrom && customTo ? { from: customFrom, to: customTo } : {}),
  };

  const query = useQuery({
    queryKey: qk.donationOverview(params as Record<string, unknown>),
    queryFn: () => dashboardService.donationsOverview(params),
    placeholderData: (prev) => prev, // control change par layout jump nahi
    meta: { persist: true },
    staleTime: 2 * 60_000,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
    enabled: allowed && (range !== "custom" || Boolean(customFrom && customTo)),
  });

  const data = query.data?.data;
  const series = data?.series ?? [];

  const causeOptions = useMemo(() => {
    // by_cause titles se hi lightweight filter bana lete hain
    return (data?.by_cause ?? []).filter((c) => c.cause_id !== null);
  }, [data]);

  /* Chart ke derived stats — hooks hain, isliye early returns se pehle. */
  const valueKey = metric === "amount" ? "amount" : "count";
  const seriesTotal = useMemo(
    () => series.reduce((sum, p) => sum + (metric === "amount" ? p.amount : p.count), 0),
    [series, metric],
  );
  const avgValue = useMemo(() => (series.length ? seriesTotal / series.length : 0), [seriesTotal, series.length]);
  /* Y-axis ke liye max — compare on ho to previous-period values bhi count. */
  const seriesMax = useMemo(
    () =>
      series.reduce(
        (m, p) => Math.max(m, metric === "amount" ? p.amount : p.count, compare ? p.previous_amount : 0),
        0,
      ),
    [series, metric, compare],
  );
  const peak = useMemo(() => {
    if (!series.length) return null;
    return series.reduce((best, p) =>
      (metric === "amount" ? p.amount : p.count) > (metric === "amount" ? best.amount : best.count) ? p : best,
    series[0]);
  }, [series, metric]);

  if (!allowed) return null;

  const downloadCsv = () => {
    const blob = new Blob([toCsv(series)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `donations-${data?.range.from}-${data?.range.to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = data?.summary;
  const change = summary?.change_pct ?? 0;
  const up = change >= 0;

  /* Graph panel ka headline + avg/peak chips + Y-axis headroom */
  const groupLabel = GROUP_LABEL[data?.range.group ?? "day"];
  const peakValue = peak ? (metric === "amount" ? peak.amount : peak.count) : 0;
  const yMax = Math.max(Math.ceil(seriesMax * 1.2), 1);
  const fmtMetric = (n: number) => (metric === "amount" ? inr(n) : num(Math.round(n)));
  const fmtCompactMetric = (n: number) => (metric === "amount" ? inrCompact(n) : num(Math.round(n)));

  /* ---------- states ---------- */
  if (query.isPending) {
    return (
      <Card>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-9 w-64" />
        </div>
        <div className="mt-4 grid gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <Skeleton className="mt-4 h-72" />
      </Card>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        message={query.error instanceof ApiError ? query.error.message : "Could not load donation overview"}
        onRetry={() => query.refetch()}
      />
    );
  }

  const empty = series.every((p) => p.amount === 0) && (summary?.total_count ?? 0) === 0;

  return (
    <Card>
      {/* Header + controls — mobile par title upar, controls neeche (wrap) */}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-extrabold">Donation Overview</h2>
            {query.isFetching && (
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand">Updating…</span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-mute">
            {data && `${new Date(data.range.from).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} — ${new Date(data.range.to).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Range segmented control — 360 px par wrap ho jata hai */}
          <div role="group" aria-label="Date range" className="flex flex-wrap rounded-xl bg-ink/5 p-1">
            {RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => {
                  setParam("range", r.value === "30d" ? null : r.value);
                  setShowCustom(false);
                }}
                aria-pressed={range === r.value && !showCustom}
                className={`min-h-9 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                  range === r.value && !showCustom ? "bg-brand text-white" : "text-mute hover:text-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
            <button
              onClick={() => setShowCustom((s) => !s)}
              aria-pressed={showCustom || range === "custom"}
              className={`min-h-9 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                showCustom || range === "custom" ? "bg-brand text-white" : "text-mute hover:text-ink"
              }`}
            >
              Custom
            </button>
          </div>
          <Button tone="ghost" onClick={downloadCsv} title="Download current series as CSV">
            ↓ CSV
          </Button>
        </div>
      </div>

      {/* Custom date picker */}
      {showCustom && (
        <div className="mt-3 flex flex-wrap items-end gap-3 rounded-xl bg-cream/70 p-3">
          <label className="flex items-center gap-2 text-[11px] font-bold text-mute">
            From
            <input
              type="date"
              value={customFrom}
              max={customTo || undefined}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="min-w-0 rounded-lg border border-black/10 bg-white px-2 py-1.5 text-xs text-ink"
            />
          </label>
          <label className="flex items-center gap-2 text-[11px] font-bold text-mute">
            To
            <input
              type="date"
              value={customTo}
              min={customFrom || undefined}
              onChange={(e) => setCustomTo(e.target.value)}
              className="min-w-0 rounded-lg border border-black/10 bg-white px-2 py-1.5 text-xs text-ink"
            />
          </label>
          <Button
            onClick={() => {
              if (customFrom && customTo) {
                setParam("range", "custom");
                setShowCustom(false);
                setParam("from", customFrom);
                setParam("to", customTo);
              }
            }}
            disabled={!customFrom || !customTo}
            className="min-h-9 py-1.5"
          >
            Apply
          </Button>
          {range === "custom" && (
            <Button tone="ghost" className="min-h-9 py-1.5" onClick={() => { setParam("from", null); setParam("to", null); setParam("range", null); setShowCustom(false); }}>
              Reset
            </Button>
          )}
        </div>
      )}

      {/* Filter row — checkbox, metric toggle aur cause select flex-wrap */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex items-center gap-2 text-xs font-bold text-mute">
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => setParam("compare", e.target.checked ? "1" : null)}
            className="h-4 w-4 accent-[#f0a30a]"
          />
          Compare with previous period
        </label>

        <div role="group" aria-label="Metric" className="flex rounded-xl bg-ink/5 p-1">
          {(["amount", "count"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setParam("metric", m === "amount" ? null : m)}
              aria-pressed={metric === m}
              className={`min-h-8 rounded-lg px-3 py-1 text-[11px] font-extrabold transition ${
                metric === m ? "bg-ink text-white" : "text-mute hover:text-ink"
              }`}
            >
              {m === "amount" ? "Amount" : "Count"}
            </button>
          ))}
        </div>

        {causeOptions.length > 0 && (
          <select
            value={causeId ?? ""}
            onChange={(e) => setParam("cause_id", e.target.value || null)}
            className="min-h-9 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-bold text-ink"
            aria-label="Filter by cause"
          >
            <option value="">All causes</option>
            {causeOptions.map((c) => (
              <option key={c.cause_id} value={String(c.cause_id)}>
                {c.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* KPIs — 420px se 2-col, xl par 4-col */}
      <div className="mt-4 grid gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Total raised"
          value={summary?.total_amount ?? 0}
          format={inr}
          accent
          pill={
            compare && summary ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  up ? "bg-forest/10 text-forest" : "bg-danger/10 text-danger-dark"
                }`}
              >
                {up ? "▲" : "▼"} {pct(Math.abs(change))}
              </span>
            ) : undefined
          }
        />
        <Kpi label="Donations" value={summary?.total_count ?? 0} format={num} />
        <Kpi label="Average donation" value={summary?.avg_donation ?? 0} format={inr} />
        <Kpi label="Unique donors" value={summary?.unique_donors ?? 0} format={num} />
      </div>

      {empty ? (
        <div className="mt-4 rounded-2xl border border-dashed border-black/10 bg-cream/40 p-10 text-center">
          <p className="text-sm font-bold">No donations in this period</p>
          <p className="mt-1 text-xs text-mute">Try a wider range or clear the cause filter.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {/* Main chart — premium panel: gradient area, avg line, peak marker */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-gradient-to-b from-cream/80 via-white to-white p-3 shadow-[0_10px_34px_rgba(14,26,58,.08)] sm:p-4">
              {/* Panel head — headline + compare pill + avg/peak chips */}
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 px-0.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-mute">
                    {metric === "amount" ? "Donation amount" : "Donation count"} · {groupLabel}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <p className="text-2xl font-extrabold tracking-tight text-ink sm:text-[26px]">
                      {fmtMetric(seriesTotal)}
                    </p>
                    {compare && summary && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          up ? "bg-forest/10 text-forest" : "bg-danger/10 text-danger-dark"
                        }`}
                      >
                        {up ? "▲" : "▼"} {pct(Math.abs(change))}
                        <span className="font-bold opacity-70">vs prev</span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="rounded-xl border border-black/5 bg-white/90 px-3 py-1.5 shadow-sm">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-mute">Avg / {groupLabel}</p>
                    <p className="text-sm font-extrabold text-ink">{fmtCompactMetric(avgValue)}</p>
                  </div>
                  <div className="rounded-xl border border-brand/30 bg-brand/10 px-3 py-1.5 shadow-sm">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-brand-dark">Peak</p>
                    <p className="text-sm font-extrabold text-brand-dark">{fmtCompactMetric(peakValue)}</p>
                  </div>
                </div>
              </div>

              <div className="mt-3 h-64 w-full sm:h-72 lg:h-80" role="img" aria-label="Donations over time">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ top: 16, right: 14, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="brandFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={BRAND} stopOpacity={0.45} />
                        <stop offset="50%" stopColor={BRAND} stopOpacity={0.14} />
                        <stop offset="100%" stopColor={BRAND} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 4" stroke="rgba(14,26,58,.07)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: MUTE, fontWeight: 700 }}
                      tickLine={false}
                      axisLine={{ stroke: "rgba(14,26,58,.12)" }}
                      minTickGap={26}
                      tickMargin={8}
                    />
                    <YAxis
                      domain={[0, yMax]}
                      tickFormatter={(v: number) => (metric === "amount" ? inrCompact(v) : num(v))}
                      tick={{ fontSize: 10, fill: MUTE, fontWeight: 700 }}
                      tickLine={false}
                      axisLine={false}
                      width={58}
                    />
                    <Tooltip
                      content={<ChartTooltip metric={metric} compare={compare} />}
                      cursor={{
                        stroke: BRAND_DARK,
                        strokeWidth: 1,
                        strokeDasharray: "4 4",
                        fill: "rgba(240,163,10,.06)",
                      }}
                    />
                    {compare && (
                      <Area
                        type="monotone"
                        dataKey="previous_amount"
                        stroke={MUTE}
                        strokeDasharray="5 4"
                        strokeWidth={1.5}
                        fill="none"
                        dot={false}
                        isAnimationActive={false}
                      />
                    )}
                    {/* Soft halo — line ke neeche halka glow */}
                    <Area
                      type="monotone"
                      dataKey={valueKey}
                      stroke={BRAND}
                      strokeOpacity={0.18}
                      strokeWidth={9}
                      fill="none"
                      dot={false}
                      isAnimationActive={false}
                    />
                    {/* Main line + gradient area */}
                    <Area
                      type="monotone"
                      dataKey={valueKey}
                      stroke={BRAND}
                      strokeWidth={2.75}
                      fill="url(#brandFill)"
                      dot={false}
                      activeDot={{ r: 5, fill: "#fff", stroke: BRAND_DARK, strokeWidth: 3 }}
                      animationDuration={900}
                      animationEasing="ease-out"
                    />
                    {avgValue > 0 && (
                      <ReferenceLine
                        y={avgValue}
                        stroke={FOREST}
                        strokeWidth={1.25}
                        strokeDasharray="6 5"
                        label={{
                          value: `Avg ${fmtCompactMetric(avgValue)}`,
                          position: "insideTopRight",
                          fill: FOREST,
                          fontSize: 10,
                          fontWeight: 800,
                        }}
                      />
                    )}
                    {peak && (
                      <ReferenceDot
                        x={peak.label}
                        y={peakValue}
                        r={4.5}
                        fill="#fff"
                        stroke={BRAND_DARK}
                        strokeWidth={2.5}
                        label={{ value: peak.label, position: "top", fill: INK, fontSize: 10, fontWeight: 800 }}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Legend (360 px friendly — chart ke neeche) */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/5 px-0.5 pt-3 text-[11px] font-semibold text-mute">
                <span className="flex items-center gap-1.5">
                  <i className="inline-block h-2.5 w-2.5 rounded-full bg-brand" /> {metric === "amount" ? "Amount" : "Count"}
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="inline-block h-0.5 w-4 rounded-full bg-forest opacity-70" /> Average
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="inline-block h-2.5 w-2.5 rounded-full border-2 border-brand-dark bg-white" /> Peak ({peak?.label ?? "—"})
                </span>
                {compare && (
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-0.5 w-4 border-t-2 border-dashed border-mute" /> Previous period
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Side widgets */}
          <div className="space-y-4">
            {/* By cause donut */}
            <div>
              <h3 className="text-xs font-extrabold">By cause</h3>
              {causeOptions.length === 0 ? (
                <p className="mt-2 text-[11px] text-mute">No cause-tagged donations.</p>
              ) : (
                <div className="mt-2 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={causeOptions}
                        dataKey="amount"
                        nameKey="title"
                        innerRadius={42}
                        outerRadius={64}
                        paddingAngle={2}
                        animationDuration={800}
                      >
                        {causeOptions.map((_, i) => (
                          <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={causeFormatter} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <ul className="mt-1 space-y-1">
                {causeOptions.slice(0, 4).map((c, i) => (
                  <li key={c.cause_id} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
                      <i
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
                      />
                      <span className="truncate">{c.title}</span>
                    </span>
                    <span className="shrink-0 font-bold text-mute">{inrCompact(c.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* One-time vs Monthly */}
            <div>
              <h3 className="text-xs font-extrabold">One-time vs Monthly</h3>
              <div className="mt-2 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      {
                        name: "Type",
                        one_time: data?.by_type.one_time.amount ?? 0,
                        monthly: data?.by_type.monthly.amount ?? 0,
                      },
                    ]}
                    layout="vertical"
                    margin={{ left: 0, right: 8, top: 4, bottom: 4 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" hide />
                    <Tooltip formatter={typeFormatter} />
                    <Bar dataKey="one_time" stackId="a" fill={BRAND} radius={[6, 0, 0, 6]} animationDuration={800} />
                    <Bar dataKey="monthly" stackId="a" fill={FOREST} radius={[0, 6, 6, 0]} animationDuration={800} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between text-[11px] font-semibold">
                <span className="text-brand">One-time {inrCompact(data?.by_type.one_time.amount ?? 0)}</span>
                <span className="text-forest">Monthly {inrCompact(data?.by_type.monthly.amount ?? 0)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top campaigns */}
      {data && data.top_campaigns.length > 0 && (
        <div className="mt-5">
          <h3 className="text-xs font-extrabold">Top campaigns</h3>
          <ul className="mt-2 space-y-3">
            {data.top_campaigns.map((c) => {
              const p = Math.min(100, Math.round((c.raised / Math.max(c.goal, 1)) * 100));
              return (
                <li key={c.id}>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="truncate pr-3">{c.title}</span>
                    <span className="text-mute">{inrCompact(c.raised)} / {inrCompact(c.goal)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full rounded-full bg-forest transition-[width] duration-700"
                      style={{ width: `${p}%`, transitionTimingFunction: "cubic-bezier(.22,1,.36,1)" }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Summary strip */}
      {summary && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Badge value={`Largest ${inr(summary.largest_donation)}`} tone="neutral" />
          <Badge value={`${num(summary.total_count)} donations`} tone="neutral" />
          {compare && (
            <Badge
              value={`Previous ${inr(summary.previous_total_amount)} (${up ? "+" : ""}${pct(change)})}`}
              tone={up ? "success" : "danger"}
            />
          )}
        </div>
      )}
    </Card>
  );
}
