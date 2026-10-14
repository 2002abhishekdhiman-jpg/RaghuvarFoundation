/**
 * Permission catalogue — single source of truth on the frontend.
 * Mirrors DatabaseSeeder::PERMISSIONS (backend) module.action slugs.
 * Dono jagah use hota hai: /admin/permissions (read-only view) aur
 * Admins create/edit modal (enable checkboxes).
 */
import type { AdminIconName } from "@/components/admin/AdminIcon";

export interface PermissionModule {
  module: string;
  actions: string[];
  icon: AdminIconName;
}

export const PERMISSION_MODULES: PermissionModule[] = [
  { module: "dashboard", actions: ["view"], icon: "dashboard" },
  { module: "users", actions: ["view", "create", "update", "delete"], icon: "users" },
  { module: "admins", actions: ["view", "create", "update", "delete"], icon: "roles" },
  { module: "roles", actions: ["view", "create", "update", "delete"], icon: "roles" },
  { module: "permissions", actions: ["view", "create", "update"], icon: "key" },
  { module: "branches", actions: ["view", "create", "update", "delete"], icon: "branch" },
  { module: "causes", actions: ["view", "create", "update", "delete"], icon: "cause" },
  { module: "campaigns", actions: ["view", "create", "update", "delete", "publish"], icon: "campaign" },
  { module: "donations", actions: ["view", "export", "refund"], icon: "donation" },
  { module: "transactions", actions: ["view"], icon: "transaction" },
  { module: "volunteers", actions: ["view", "create", "update", "delete", "approve"], icon: "volunteer" },
  { module: "fundraisers", actions: ["view", "create", "update", "delete", "approve"], icon: "fundraiser" },
  { module: "beneficiaries", actions: ["view", "create", "update", "delete"], icon: "beneficiary" },
  { module: "support_requests", actions: ["view", "create", "update", "delete"], icon: "support" },
  { module: "stories", actions: ["view", "create", "update", "delete", "publish"], icon: "story" },
  { module: "gallery", actions: ["view", "upload", "update", "delete"], icon: "gallery" },
  { module: "events", actions: ["view", "create", "update", "delete", "publish"], icon: "calendar" },
  { module: "blog", actions: ["view", "create", "update", "delete", "publish"], icon: "blog" },
  { module: "team", actions: ["view", "create", "update", "delete"], icon: "team" },
  { module: "testimonials", actions: ["view", "create", "update", "delete"], icon: "quote" },
  { module: "faqs", actions: ["view", "create", "update", "delete"], icon: "faq" },
  { module: "documents", actions: ["view", "upload", "update", "delete"], icon: "document" },
  { module: "reports", actions: ["view", "export"], icon: "chart" },
  { module: "settings", actions: ["view", "update"], icon: "settings" },
  { module: "activity_logs", actions: ["view"], icon: "logs" },
  { module: "media", actions: ["view", "upload", "update", "delete"], icon: "media" },
];

/** Flat list: ["dashboard.view", "users.view", ...] */
export const ALL_PERMISSION_SLUGS: string[] = PERMISSION_MODULES.flatMap((m) =>
  m.actions.map((a) => `${m.module}.${a}`),
);

export function moduleSlugs(module: PermissionModule): string[] {
  return module.actions.map((a) => `${module.module}.${a}`);
}

export function prettyAction(action: string): string {
  return action.replace(/_/g, " ");
}

export function prettyModule(module: string): string {
  return module.replace(/_/g, " ");
}
