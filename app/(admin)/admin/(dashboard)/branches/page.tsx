"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminBranchesPage() {
  return (
    <CrudPage
      module="branches"
      title="Branches"
      description="Branch offices with location and contact info."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "code", label: "Code", required: true },
        { key: "city", label: "City" },
        { key: "state", label: "State", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
        { key: "address", label: "Address", hideInTable: true },
        { key: "phone", label: "Phone", hideInTable: true },
        { key: "email", label: "Email", type: "email", hideInTable: true },
        { key: "users_count", label: "Users" },
      ]}
    />
  );
}
