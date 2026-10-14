import { redirect } from "next/navigation";

/**
 * /admin → /admin/dashboard
 * Unauthenticated visitors are already bounced to /admin/login by the
 * edge middleware before this page ever renders.
 */
export default function AdminIndexPage() {
  redirect("/admin/dashboard");
}
