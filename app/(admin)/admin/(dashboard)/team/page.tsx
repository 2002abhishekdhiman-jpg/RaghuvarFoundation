"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminTeamPage() {
  return (
    <CrudPage
      module="team"
      title="Team"
      description="Team members shown on the public site."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "designation", label: "Designation" },
        { key: "email", label: "Email", type: "email", hideInTable: true },
        { key: "phone", label: "Phone", hideInTable: true },
        { key: "image", label: "Image URL", hideInTable: true },
        { key: "bio", label: "Bio", type: "textarea", hideInTable: true },
        { key: "sort_order", label: "Sort Order", type: "number", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
      ]}
    />
  );
}
