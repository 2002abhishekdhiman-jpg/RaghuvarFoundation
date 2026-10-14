import { TableSkeleton } from "@/components/admin/ui";

export default function DonationsLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading donations">
      <div className="space-y-2">
        <div className="shimmer h-7 w-44 rounded-lg bg-black/5" />
        <div className="shimmer h-4 w-72 max-w-full rounded-lg bg-black/5" />
      </div>
      <div className="shimmer h-11 w-full max-w-sm rounded-xl bg-black/5" />
      <TableSkeleton rows={8} />
    </div>
  );
}
