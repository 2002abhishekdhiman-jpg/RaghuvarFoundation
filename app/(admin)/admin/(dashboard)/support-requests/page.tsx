"use client";

import CrudPage from "@/components/admin/CrudPage";
import type { CrudRow } from "@/lib/types/backend";

export default function AdminSupportRequestsPage() {
  return (
    <CrudPage
      module="support-requests"
      title="Support Requests"
      description='"Need Help" requests from the public.'
      canCreate={false}
      actions={(row: CrudRow) =>
        row.status === "pending"
          ? [{ label: "Mark In-Review", action: "review" }]
          : []
      }
      fields={[
        { key: "request_number", label: "Request #" },
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "support_type", label: "Type" },
        { key: "status", label: "Status", badge: true },
        { key: "created_at", label: "Date" },
        { key: "email", label: "Email", hideInTable: true },
        { key: "location", label: "Location", hideInTable: true },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
