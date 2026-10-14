/**
 * Admin CRUD service — one generic client for all module endpoints.
 * Endpoints mirror backend/routes/api.php (api/v1/admin/*).
 */
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/api-client";
import type { CrudRow } from "@/lib/types/backend";

export type CrudModule =
  | "causes" | "campaigns" | "events" | "blog" | "blog-categories"
  | "gallery" | "gallery-categories" | "team" | "testimonials" | "faqs"
  | "documents" | "media" | "roles" | "branches" | "stories"
  | "beneficiaries" | "impact-statistics" | "announcements" | "settings"
  | "admins" | "donations" | "transactions" | "volunteers" | "fundraisers"
  | "support-requests" | "contact-messages" | "newsletter-subscribers"
  | "activity-logs";

export type CrudListParams = {
  search?: string;
  status?: string;
  sort?: string;
  dir?: "asc" | "desc";
  page?: number;
  per_page?: number;
  [key: string]: unknown;
};

function qs(params: CrudListParams = {}): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const crudService = {
  list(module: CrudModule, params: CrudListParams = {}) {
    return apiClient<ApiListEnvelope<CrudRow>>(`/admin/${module}${qs(params)}`);
  },

  get(module: CrudModule, id: number) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/${module}/${id}`);
  },

  create(module: CrudModule, body: Record<string, unknown>) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/${module}`, { method: "POST", body });
  },

  update(module: CrudModule, id: number, body: Record<string, unknown>) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/${module}/${id}`, { method: "PATCH", body });
  },

  remove(module: CrudModule, id: number) {
    return apiClient<ApiEnvelope<null>>(`/admin/${module}/${id}`, { method: "DELETE" });
  },

  /** Workflow actions (approve/reject) and custom verbs. */
  action(module: string, id: number, action: string) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/${module}/${id}/${action}`, { method: "PATCH" });
  },
};

/** Non-CRUD specific clients. */
export const donationsService = {
  list(params: CrudListParams = {}) {
    return crudService.list("donations" as CrudModule, params);
  },
};

export const transactionsService = {
  list(params: CrudListParams = {}) {
    return crudService.list("transactions" as CrudModule, params);
  },
};

export const volunteersService = {
  list(params: CrudListParams = {}) {
    return crudService.list("volunteers" as CrudModule, params);
  },
  approve(id: number) {
    return crudService.action("volunteers", id, "approve");
  },
  reject(id: number) {
    return crudService.action("volunteers", id, "reject");
  },
};

export const fundraisersService = {
  list(params: CrudListParams = {}) {
    return crudService.list("fundraisers" as CrudModule, params);
  },
  approve(id: number) {
    return crudService.action("fundraisers", id, "approve");
  },
  reject(id: number) {
    return crudService.action("fundraisers", id, "reject");
  },
};

export const supportRequestsService = {
  list(params: CrudListParams = {}) {
    return crudService.list("support-requests" as CrudModule, params);
  },
  update(id: number, body: Record<string, unknown>) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/support-requests/${id}`, { method: "PATCH", body });
  },
};

export const contactMessagesService = {
  list(params: CrudListParams = {}) {
    return crudService.list("contact-messages" as CrudModule, params);
  },
  update(id: number, body: Record<string, unknown>) {
    return apiClient<ApiEnvelope<CrudRow>>(`/admin/contact-messages/${id}`, { method: "PATCH", body });
  },
};

export const newsletterService = {
  list(params: CrudListParams = {}) {
    return crudService.list("newsletter-subscribers" as CrudModule, params);
  },
  remove(id: number) {
    return apiClient<ApiEnvelope<null>>(`/admin/newsletter-subscribers/${id}`, { method: "DELETE" });
  },
};

export const lookupsService = {
  users() {
    return apiClient<ApiEnvelope<{ id: number; name: string; email: string }[]>>("/admin/users-lookup");
  },
  branches() {
    return crudService.list("branches", { per_page: 100 });
  },
  causes() {
    return crudService.list("causes", { per_page: 100 });
  },
  blogCategories() {
    return crudService.list("blog-categories", { per_page: 100 });
  },
  galleryCategories() {
    return crudService.list("gallery-categories", { per_page: 100 });
  },
};

export const activityLogsService = {
  list(params: CrudListParams = {}) {
    return crudService.list("activity-logs" as CrudModule, params);
  },
};
