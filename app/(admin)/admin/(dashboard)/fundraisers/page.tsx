"use client";

import CrudPage from "@/components/admin/CrudPage";
import type { CrudRow } from "@/lib/types/backend";

export default function AdminFundraisersPage() {
  return (
    <CrudPage
      module="fundraisers"
      title="Fundraisers"
      description="Community fundraiser applications — approve or reject."
      canCreate={false}
      actions={(row: CrudRow) =>
        row.approval_status === "pending"
          ? [
              { label: "Approve", action: "approve", tone: "positive" as const },
              { label: "Reject", action: "reject", tone: "negative" as const },
            ]
          : []
      }
      fields={[
        { key: "title", label: "Title" },
        { key: "user.name", label: "By" },
        { key: "goal_amount", label: "Goal", money: true },
        { key: "raised_amount", label: "Raised", money: true },
        { key: "approval_status", label: "Approval", badge: true },
        { key: "status", label: "Status", badge: true },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "start_date", label: "Start Date", type: "date", hideInTable: true },
        { key: "end_date", label: "End Date", type: "date", hideInTable: true },
      ]}
    />
  );
}
