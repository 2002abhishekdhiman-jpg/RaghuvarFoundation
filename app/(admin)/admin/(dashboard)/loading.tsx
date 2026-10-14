import { TableSkeleton } from "@/components/admin/ui";

/** Route-level skeleton: navigation ke dauran instantly shell dikhta hai. */
export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="space-y-2">
        <div className="shimmer h-7 w-52 rounded-lg bg-black/5" />
        <div className="shimmer h-4 w-72 max-w-full rounded-lg bg-black/5" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shimmer h-28 rounded-2xl bg-black/5" />
        ))}
      </div>
      <TableSkeleton rows={6} />
    </div>
  );
}
