import Link from "next/link";
import { GradientButton } from "@/components/ui/gradient-button";

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-cream px-4">
      <div className="text-center">
        <p className="text-7xl font-extrabold text-brand">403</p>
        <h1 className="mt-3 text-2xl font-extrabold">Access Forbidden</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-mute">
          Your account does not have permission to view this module. Contact your Super Admin if you believe this is a
          mistake.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <GradientButton asChild>
            <Link href="/admin/dashboard">Back to Dashboard</Link>
          </GradientButton>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-black/10 px-6 py-3 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
          >
            Public Website
          </Link>
        </div>
      </div>
    </main>
  );
}
