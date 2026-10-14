/** Dashboard first-visit skeleton — layout shape ko match karta hai. */
export default function DashboardRouteLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="shimmer h-7 w-64 rounded-lg bg-black/5" />
        <div className="shimmer h-4 w-80 max-w-full rounded-lg bg-black/5" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shimmer h-28 rounded-2xl bg-black/5" />
        ))}
      </div>
      <div className="shimmer h-96 rounded-2xl bg-black/5" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="shimmer h-64 rounded-2xl bg-black/5" />
        <div className="shimmer h-64 rounded-2xl bg-black/5" />
      </div>
    </div>
  );
}
