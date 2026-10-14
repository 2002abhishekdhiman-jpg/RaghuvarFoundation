"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminActivityLogsPage() {
  return (
    <CrudPage
      module="activity-logs"
      title="Activity Logs"
      description="Audit trail of every admin action — read-only."
      readOnly
      fields={[
        { key: "created_at", label: "Time" },
        { key: "user.name", label: "User" },
        { key: "module", label: "Module" },
        { key: "action", label: "Action" },
        { key: "description", label: "Description" },
        { key: "ip_address", label: "IP", hideInTable: true },
      ]}
    />
  );
}
