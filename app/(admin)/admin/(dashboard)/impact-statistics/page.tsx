"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminImpactStatisticsPage() {
  return (
    <CrudPage
      module="impact-statistics"
      title="Impact Statistics"
      description="Homepage counters (campaigns, funds, volunteers...)."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "value", label: "Value", type: "number", required: true },
        { key: "prefix", label: "Prefix", placeholder: "₹" },
        { key: "suffix", label: "Suffix", placeholder: "L, +, %" },
        { key: "sort_order", label: "Sort", type: "number" },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "icon", label: "Icon", hideInTable: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
      ]}
    />
  );
}
