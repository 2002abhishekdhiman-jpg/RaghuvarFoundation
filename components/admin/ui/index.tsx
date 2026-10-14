/** Shared admin UI — "Warm trust" design system (ink + brand + forest + cream). */
import { motion } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------- Card ---------------- */
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-black/5 bg-white p-4 shadow-[0_8px_30px_rgba(14,26,58,.06)] sm:p-5 ${className}`}>
      {children}
    </section>
  );
}

/* ---------------- StatCard ---------------- */
export function StatCard({
  label,
  value,
  accent = false,
  hint,
  index = 0,
  icon,
  tone = "brand",
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  hint?: string;
  index?: number;
  icon?: React.ReactNode;
  tone?: "brand" | "forest" | "ink";
}) {
  const bars = { brand: "bg-brand", forest: "bg-forest", ink: "bg-ink" } as const;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 11) * 0.05, ease }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-black/5 bg-white p-5 shadow-[0_8px_30px_rgba(14,26,58,.06)] transition-shadow hover:shadow-[0_16px_44px_rgba(14,26,58,.12)]"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${bars[tone]}`} aria-hidden />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-mute">{label}</p>
          <p className={`mt-2 truncate text-2xl font-extrabold tracking-tight ${accent ? "text-brand" : "text-ink"}`}>
            {value}
          </p>
          {hint && <p className="mt-1 text-[11px] font-semibold text-mute">{hint}</p>}
        </div>
        {icon && (
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand transition-all duration-300 group-hover:scale-105">
            {icon}
          </span>
        )}
      </div>
    </motion.div>
  );
}

/* ---------------- PageHeader ---------------- */
export function PageHeader({
  title,
  description,
  count,
  actions,
  breadcrumbs,
}: {
  title: string;
  description?: string;
  count?: number;
  actions?: React.ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap gap-1 text-[11px] font-semibold text-mute">
            {breadcrumbs.map((b, i) => (
              <span key={b.label} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden>/</span>}
                <span className={i === breadcrumbs.length - 1 ? "text-ink" : ""}>{b.label}</span>
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-extrabold md:text-2xl">{title}</h1>
          {count !== undefined && (
            <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-extrabold text-brand">{count}</span>
          )}
        </div>
        {description && <p className="mt-1 text-xs text-mute">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- Button ----------------
 * primary/secondary = website gradient theme (GradientButton CSS se),
 * ghost/danger = solid utility colors. Har dashboard button yahin se. */
 type ButtonTone = "primary" | "secondary" | "ghost" | "danger";
const BTN_TONES: Record<ButtonTone, string> = {
  // utilities layer components layer ko override karta — isliye yahan sirf
  // gradient class + text color, koi bg-* nahi.
  primary: "gradient-button text-white",
  secondary: "gradient-button gradient-button-variant text-white",
  ghost: "bg-ink/5 text-ink hover:bg-ink/10 transition",
  danger: "bg-danger text-white hover:bg-danger-dark transition",
};
const SPINNER_TONES: Record<ButtonTone, string> = {
  primary: "border-white/40 border-t-white",
  secondary: "border-white/40 border-t-white",
  ghost: "border-ink/30 border-t-ink",
  danger: "border-white/40 border-t-white",
};

export function Button({
  children,
  tone = "primary",
  loading = false,
  disabled,
  className = "",
  type = "button",
  onClick,
  title,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  tone?: ButtonTone;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  title?: string;
  /** Icon-only buttons (jaise ⬆ Upload) ke liye screen-reader label. */
  "aria-label"?: string;
}) {
  const isGradient = tone === "primary" || tone === "secondary";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      aria-label={ariaLabel}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
        isGradient ? "" : "transition"
      } ${BTN_TONES[tone]} ${className}`}
    >
      {loading && (
        <span
          aria-hidden
          className={`h-3.5 w-3.5 animate-spin rounded-full border-2 ${SPINNER_TONES[tone]}`}
        />
      )}
      {children}
    </button>
  );
}

/* ---------------- Badge ---------------- */
export type BadgeTone = "success" | "warn" | "danger" | "neutral";
const BADGE_TONES: Record<BadgeTone, string> = {
  success: "bg-forest/10 text-forest",
  warn: "bg-brand/15 text-[#b97b00]",
  danger: "bg-danger/10 text-danger-dark",
  neutral: "bg-black/5 text-mute",
};

export function badgeTone(value: unknown): BadgeTone {
  const v = String(value ?? "").toLowerCase();
  if (["active", "published", "approved", "success", "paid", "yes"].includes(v)) return "success";
  if (["pending", "draft", "processing", "in_review"].includes(v)) return "warn";
  if (["rejected", "failed", "disabled", "cancelled", "canceled", "expired"].includes(v)) return "danger";
  return "neutral";
}

export function Badge({ value, tone }: { value: React.ReactNode; tone?: BadgeTone }) {
  const t = tone ?? badgeTone(value);
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${BADGE_TONES[t]}`}>{value}</span>
  );
}

/* ---------------- Skeleton ---------------- */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`shimmer rounded-xl bg-black/5 ${className}`} />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-2 rounded-2xl border border-black/5 bg-white p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12" />
      ))}
    </div>
  );
}

/* ---------------- EmptyState ---------------- */
export function EmptyState({
  title = "No records found",
  description = "Try a different search or create the first entry.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-black/10 bg-white p-10 text-center">
      <p className="text-sm font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-xs text-mute">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/* ---------------- ErrorState ---------------- */
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-danger/20 bg-danger/5 p-6 text-center" role="alert">
      <p className="text-sm font-bold text-danger-dark">{message}</p>
      <Button tone="primary" className="mt-4" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
