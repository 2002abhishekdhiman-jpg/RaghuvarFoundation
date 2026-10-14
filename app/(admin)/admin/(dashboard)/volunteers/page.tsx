"use client";

import CrudPage from "@/components/admin/CrudPage";
import type { CrudRow } from "@/lib/types/backend";

export default function AdminVolunteersPage() {
  return (
    <CrudPage
      module="volunteers"
      title="Volunteers"
      description="Volunteer applications — approve or reject."
      canCreate={false}
      actions={(row: CrudRow) =>
        row.status === "pending"
          ? [
              { label: "Approve", action: "approve", tone: "positive" as const },
              { label: "Reject", action: "reject", tone: "negative" as const },
            ]
          : []
      }
      fields={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "city", label: "City" },
        { key: "status", label: "Status", badge: true },
        { key: "occupation", label: "Occupation", hideInTable: true },
        { key: "availability", label: "Availability", hideInTable: true },
        { key: "message", label: "Message", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
