/** Shared formatting — INR currency + percentages. Sabhi charts/cards yahin se use karein. */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** ₹1,20,000 */
export function inr(n: number | string): string {
  return inrFormatter.format(Number(n) || 0);
}

/**
 * Compact INR: ₹1.2L, ₹3.4Cr, ₹500
 * Indian numbering (lakh/crore) use hoti hai.
 */
export function inrCompact(n: number | string): string {
  const v = Number(n) || 0;
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";

  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(abs >= 1e8 ? 0 : 1)}Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(abs >= 1e6 ? 0 : 1)}L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

/** 12.5 → "12.5%" */
export function pct(n: number | string, digits = 1): string {
  const v = Number(n) || 0;
  return `${v.toFixed(digits).replace(/\.0$/, "")}%`;
}

/** Plain number with Indian grouping: 1,23,456 */
export function num(n: number | string): string {
  return (Number(n) || 0).toLocaleString("en-IN");
}
