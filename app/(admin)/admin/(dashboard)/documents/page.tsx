"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminDocumentsPage() {
  return (
    <CrudPage
      module="documents"
      title="Documents"
      description="Public documents like annual reports and registrations."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "type", label: "Type", required: true },
        { key: "year", label: "Year", type: "number" },
        { key: "file_path", label: "File URL", required: true, hideInTable: true },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
      ]}
    />
  );
}
