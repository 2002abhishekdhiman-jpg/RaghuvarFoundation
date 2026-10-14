import { apiClient, type ApiEnvelope } from "@/lib/api-client";
import type { AuthPayload, AdminUser } from "@/lib/types/backend";

export const authService = {
  login(email: string, password: string, remember = false) {
    return apiClient<ApiEnvelope<AuthPayload>>("/auth/login", {
      method: "POST",
      body: { email, password, remember },
    });
  },

  me() {
    return apiClient<ApiEnvelope<AuthPayload["user"]>>("/auth/me");
  },

  logout() {
    return apiClient<ApiEnvelope<null>>("/auth/logout", { method: "POST" });
  },

  forgotPassword(email: string) {
    return apiClient<ApiEnvelope<null>>("/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
  },

  resetPassword(payload: { token: string; email: string; password: string; password_confirmation: string }) {
    return apiClient<ApiEnvelope<null>>("/auth/reset-password", {
      method: "POST",
      body: payload,
    });
  },
};

export const adminService = {
  list(params: { search?: string; status?: string; page?: number; per_page?: number } = {}) {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.status) q.set("status", params.status);
    if (params.page) q.set("page", String(params.page));
    if (params.per_page) q.set("per_page", String(params.per_page));
    const qs = q.toString();
    // Real route: api/v1/admin/admins (backend routes/api.php admin prefix).
    return apiClient<ApiEnvelope<AdminUser[]>>(`/admin/admins${qs ? `?${qs}` : ""}`);
  },
};
