import { apiClient, type ApiEnvelope } from "@/lib/api-client";
import type { DashboardData, ApiCause, ApiEvent, ApiBlogPost, ApiHomePayload, DonationOverviewData, DonationOverviewParams } from "@/lib/types/backend";

function qs(params: DonationOverviewParams): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const dashboardService = {
  get() {
    return apiClient<ApiEnvelope<DashboardData>>("/admin/dashboard");
  },

  /** Donation overview graph (permissions: donations.view). */
  donationsOverview(params: DonationOverviewParams = {}) {
    return apiClient<ApiEnvelope<DonationOverviewData>>(`/admin/dashboard/donations-overview${qs(params)}`);
  },
};

/** Public content — used by existing pages when NEXT_PUBLIC_API_URL is configured. */
/** Public GETs: 60 s revalidate — server cache, har visit par DB hit nahi. */
const PUB: { next: { revalidate: number; tags: string[] } } = {
  next: { revalidate: 60, tags: ["public"] },
};

export const publicService = {
  home() {
    return apiClient<ApiEnvelope<ApiHomePayload>>("/home", PUB);
  },

  causes() {
    return apiClient<ApiEnvelope<ApiCause[]>>("/causes", PUB);
  },

  cause(slug: string) {
    return apiClient<ApiEnvelope<ApiCause>>(`/causes/${slug}`, PUB);
  },

  /** Published + upcoming events (listing page). */
  events() {
    return apiClient<ApiEnvelope<ApiEvent[]>>("/events", PUB);
  },

  /** Published event — big view detail. */
  event(slug: string) {
    return apiClient<ApiEnvelope<ApiEvent>>(`/events/${slug}`, PUB);
  },

  /** Published blog posts (listing page). */
  blog() {
    return apiClient<ApiEnvelope<ApiBlogPost[]>>("/blog", PUB);
  },

  /** Published post — big view (article) detail. */
  blogPost(slug: string) {
    return apiClient<ApiEnvelope<ApiBlogPost>>(`/blog/${slug}`, PUB);
  },

  contact(payload: { name: string; email: string; phone?: string; subject?: string; message: string }) {
    return apiClient<ApiEnvelope<{ id: number }>>("/contact", { method: "POST", body: payload });
  },

  newsletter(email: string) {
    return apiClient<ApiEnvelope<null>>("/newsletter", { method: "POST", body: { email } });
  },
};
