import { apiClient, type ApiEnvelope } from "@/lib/api-client";

export interface AdminNotification {
  id: string;
  type: string;
  data: {
    kind?: "donation" | "contact" | string;
    title?: string;
    body?: string;
    href?: string;
    donor_name?: string;
    amount?: number;
    name?: string;
    email?: string;
    [key: string]: unknown;
  };
  read_at: string | null;
  created_at: string;
}

export const notificationsService = {
  list() {
    return apiClient<ApiEnvelope<{ items: AdminNotification[]; unread: number }>>("/notifications");
  },

  readAll() {
    return apiClient<ApiEnvelope<null>>("/notifications/read-all", { method: "POST" });
  },
};
