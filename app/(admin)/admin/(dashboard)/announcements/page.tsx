"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminAnnouncementsPage() {
  return (
    <CrudPage
      module="announcements"
      title="Announcements"
      description="Homepage banner announcements."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "link", label: "Link" },
        { key: "start_at", label: "Starts", type: "datetime-local" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "end_at", label: "Ends", type: "datetime-local", hideInTable: true },
      ]}
    />
  );
}
