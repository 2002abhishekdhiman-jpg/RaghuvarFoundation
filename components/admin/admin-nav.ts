/** Admin navigation — sidebar aur breadcrumbs dono yahin se. */
import type { AdminIconName } from "@/components/admin/AdminIcon";

export type NavItem = { label: string; href: string; permission?: string; icon: AdminIconName };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin/dashboard", permission: "dashboard.view", icon: "dashboard" }],
  },
  {
    label: "Administration",
    items: [
      { label: "Admins", href: "/admin/admins", permission: "admins.view", icon: "users" },
      { label: "Roles", href: "/admin/roles", permission: "roles.view", icon: "roles" },
      { label: "Permissions", href: "/admin/permissions", permission: "permissions.view", icon: "key" },
      { label: "Branches", href: "/admin/branches", permission: "branches.view", icon: "branch" },
      { label: "Settings", href: "/admin/settings", permission: "settings.view", icon: "settings" },
      { label: "Activity Logs", href: "/admin/activity-logs", permission: "activity_logs.view", icon: "logs" },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Causes", href: "/admin/causes", permission: "causes.view", icon: "cause" },
      { label: "Campaigns", href: "/admin/campaigns", permission: "campaigns.view", icon: "campaign" },
      { label: "Blog", href: "/admin/blog", permission: "blog.view", icon: "blog" },
      { label: "Blog Categories", href: "/admin/blog-categories", permission: "blog.view", icon: "grid" },
      { label: "Events", href: "/admin/events", permission: "events.view", icon: "calendar" },
      { label: "Stories", href: "/admin/stories", permission: "stories.view", icon: "story" },
      { label: "Gallery", href: "/admin/gallery", permission: "gallery.view", icon: "gallery" },
      { label: "Gallery Categories", href: "/admin/gallery-categories", permission: "gallery.view", icon: "grid" },
      { label: "Team", href: "/admin/team", permission: "team.view", icon: "team" },
      { label: "Testimonials", href: "/admin/testimonials", permission: "testimonials.view", icon: "quote" },
      { label: "FAQs", href: "/admin/faqs", permission: "faqs.view", icon: "faq" },
      { label: "Documents", href: "/admin/documents", permission: "documents.view", icon: "document" },
      { label: "Media", href: "/admin/media", permission: "media.view", icon: "media" },
    ],
  },
  {
    label: "Donations",
    items: [
      { label: "Donations", href: "/admin/donations", permission: "donations.view", icon: "donation" },
      { label: "Transactions", href: "/admin/transactions", permission: "transactions.view", icon: "transaction" },
      { label: "Fundraisers", href: "/admin/fundraisers", permission: "fundraisers.view", icon: "fundraiser" },
    ],
  },
  {
    label: "Engagement",
    items: [
      { label: "Volunteers", href: "/admin/volunteers", permission: "volunteers.view", icon: "volunteer" },
      { label: "Support Requests", href: "/admin/support-requests", permission: "support_requests.view", icon: "support" },
      { label: "Beneficiaries", href: "/admin/beneficiaries", permission: "beneficiaries.view", icon: "beneficiary" },
      { label: "Contact Messages", href: "/admin/contact-messages", permission: "support_requests.view", icon: "mail" },
      { label: "Newsletter", href: "/admin/newsletter-subscribers", permission: "support_requests.view", icon: "newsletter" },
    ],
  },
  {
    label: "Site",
    items: [
      { label: "Site Content", href: "/admin/home-content", permission: "settings.view", icon: "megaphone" },
      { label: "Impact Stats", href: "/admin/impact-statistics", permission: "settings.view", icon: "chart" },
      { label: "Announcements", href: "/admin/announcements", permission: "settings.view", icon: "megaphone" },
    ],
  },
];

/** Active item dhoondho (sabse lamba matching href). */
export function findActiveItem(pathname: string, items: NavItem[]): NavItem | undefined {
  return items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
