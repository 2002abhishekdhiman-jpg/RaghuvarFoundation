/**
 * Types mirroring the Laravel API contract (lib/api-client.ts consumers).
 */

export interface BranchRef {
  id: number;
  name: string;
  code: string;
}

export interface RoleRef {
  id: number;
  name: string;
  slug: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: "active" | "disabled";
  data_scope: "GLOBAL" | "OWN_BRANCH" | "ASSIGNED_RECORDS" | "OWN_RECORDS";
  role: RoleRef | null;
  branch: BranchRef | null;
  /** null = role se inherit; [] = koi nahi; [...] = Super Admin ki chosen set */
  permissions_override: string[] | null;
  last_login_at: string | null;
  created_at?: string;
}

export interface AuthPayload {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    branch: BranchRef | null;
    role: RoleRef | null;
    data_scope: string;
    permissions: string[];
    is_super_admin: boolean;
  };
}

export interface DashboardData {
  user: { name: string; role: string | null; branch: string | null; data_scope: string };
  donations?: {
    total: number;
    total_amount: number;
    this_month_amount: number;
    one_time: number;
    monthly: number;
    trend: { month: string; total: number }[];
  };
  campaigns?: {
    active: number;
    featured: number;
    performance: { id: number; title: string; goal_amount: string; raised_amount: string }[];
  };
  volunteers?: { total: number; pending: number };
  fundraisers_pending?: number;
  support_requests_pending?: number;
  upcoming_events?: { id: number; title: string; start_at: string | null; venue: string | null }[];
  recent_donations?: {
    id: number;
    donation_number: string;
    donor_name: string;
    donor_email: string;
    amount: number;
    donation_type: "one_time" | "monthly";
    payment_status: "pending" | "success" | "failed" | "refunded";
    cause: string | null;
    created_at: string;
  }[];
  contact_messages_new?: number;
  recent_contact_messages?: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    subject: string | null;
    status: "new" | "read" | "assigned" | "archived";
    created_at: string;
  }[];
  recent_activity?: {
    id: number;
    action: string;
    module: string;
    description: string | null;
    created_at: string;
    user?: { name: string } | null;
  }[];
}

export interface ApiCause {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  image: string | null;
  icon: string | null;
  /** Published campaigns ka progress (public /causes + /home payload). */
  goal?: number;
  raised?: number;
  /** Program page + nav dropdown content (nullable). */
  nav_label?: string | null;
  eyebrow?: string | null;
  accent?: string | null;
  points?: { title: string; text: string }[] | null;
  stats?: { label: string; value: number; suffix?: string | null }[] | null;
  meta_title?: string | null;
}

/** GET /home se aane wale naye payloads */
export interface ApiTeamMember {
  id: number;
  name: string;
  designation: string | null;
  image: string | null;
}

export interface ApiImpactStat {
  id: number;
  title: string;
  value: number;
  prefix: string | null;
  suffix: string | null;
  status?: string;
}

export interface ApiGalleryImage {
  id: number;
  file_path: string;
  alt_text: string | null;
  caption: string | null;
}

export interface ApiTestimonial {
  id: number;
  name: string;
  designation: string | null;
  image: string | null;
  content: string;
}

/** GET /api/v1/events (+ /home me events) — public event card/detail. */
export interface ApiEvent {
  id: number;
  title: string;
  slug: string;
  image: string | null;
  badge: string | null;
  venue: string | null;
  address: string | null;
  start_at: string | null;
  end_at: string | null;
  registration_required?: boolean;
  status?: string;
  description?: string | null;
}

export interface ApiBlogAuthor {
  id: number;
  name: string;
}

export interface ApiBlogCategory {
  id: number;
  name: string;
  slug: string;
}

/** GET /api/v1/blog (+ /home me blog_posts) — public article card/detail. */
export interface ApiBlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content?: string | null;
  cover_image: string | null;
  published_at: string | null;
  status?: string;
  author?: ApiBlogAuthor | null;
  category?: ApiBlogCategory | null;
  meta_title?: string | null;
  meta_description?: string | null;
}

/** GET /api/v1/home — site sections jo dynamic hain (baaki unknown). */
export interface ApiHomePayload {
  causes?: ApiCause[];
  events?: ApiEvent[];
  blog_posts?: ApiBlogPost[];
  team?: ApiTeamMember[];
  impact_statistics?: ApiImpactStat[];
  gallery?: ApiGalleryImage[];
  testimonials?: ApiTestimonial[];
  partners?: string[];
  /** Settings key-value maps (site.name, hero.title, ...) — null matlab missing. */
  site?: Record<string, string | null>;
  hero?: Record<string, string | null> & { images?: string[] };
  about?: Record<string, string | null>;
  donate?: Record<string, string | null>;
  /** Inner pages copy (page.about.*, page.events.*, page.blog.*). */
  pages?: Record<string, Record<string, string | null>>;
  [key: string]: unknown;
}

/** Generic row returned by the admin CRUD endpoints. */
export type CrudRow = Record<string, unknown> & { id: number };

/* ------------------------------------------------------------------ *
 * GET /admin/dashboard/donations-overview
 * ------------------------------------------------------------------ */

export type OverviewRange = "7d" | "30d" | "90d" | "12m" | "ytd" | "all" | "custom";
export type OverviewGroup = "day" | "week" | "month";

export interface DonationOverviewParams {
  range?: OverviewRange;
  from?: string; // Y-m-d (custom ke liye required)
  to?: string;
  group?: OverviewGroup;
  cause_id?: number;
  campaign_id?: number;
  compare?: 0 | 1;
}

export interface DonationOverviewPoint {
  period: string;
  label: string;
  amount: number;
  count: number;
  one_time: number;
  monthly: number;
  previous_amount: number;
}

export interface DonationOverviewData {
  range: { from: string; to: string; group: OverviewGroup };
  summary: {
    total_amount: number;
    total_count: number;
    avg_donation: number;
    largest_donation: number;
    unique_donors: number;
    previous_total_amount: number;
    change_pct: number;
  };
  series: DonationOverviewPoint[];
  by_cause: { cause_id: number | null; title: string; amount: number; count: number }[];
  by_type: {
    one_time: { amount: number; count: number };
    monthly: { amount: number; count: number };
  };
  top_campaigns: { id: number; title: string; raised: number; goal: number }[];
}
