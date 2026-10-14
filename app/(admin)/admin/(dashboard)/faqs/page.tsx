"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminFaqsPage() {
  return (
    <CrudPage
      module="faqs"
      title="FAQs"
      description="Frequently asked questions shown on the public site."
      fields={[
        { key: "question", label: "Question", required: true },
        { key: "category", label: "Category" },
        { key: "answer", label: "Answer", type: "textarea", required: true, hideInTable: true },
        { key: "sort_order", label: "Sort Order", type: "number", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
      ]}
    />
  );
}
