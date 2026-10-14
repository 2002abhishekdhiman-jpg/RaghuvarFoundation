"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminRolesPage() {
  return (
    <CrudPage
      module="roles"
      title="Roles"
      description="Role definitions with permission sets. System roles are protected."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug" },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "users_count", label: "Users" },
      ]}
    />
  );
}
