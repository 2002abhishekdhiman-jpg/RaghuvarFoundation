export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <path d="M4 20c4-10 10-14 22-14-4 6-8 9-14 10z" fill="#e5484d" />
        <path d="M6 26c2-8 8-12 20-12-3 6-8 10-14 11z" fill="#f0a30a" />
        <path d="M12 6c-1 6 1 12 6 18 0-8 2-13 8-16z" fill="#0b5a48" opacity=".9" />
      </svg>
      <span className={`text-lg font-extrabold leading-none ${light ? "text-white" : "text-ink"}`}>Raghuvar<span className="block text-[10px] font-semibold tracking-wide text-brand">Foundation</span></span>
    </span>
  );
}
