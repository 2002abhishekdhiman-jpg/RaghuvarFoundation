"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminTestimonialsPage() {
  return (
    <CrudPage
      module="testimonials"
      title="Testimonials"
      description="Supporter quotes shown on the public site."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "designation", label: "Designation" },
        { key: "content", label: "Quote", type: "textarea", required: true, hideInTable: true },
        { key: "image", label: "Image URL", hideInTable: true },
        { key: "sort_order", label: "Sort Order", type: "number", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
      ]}
    />
  );
}
