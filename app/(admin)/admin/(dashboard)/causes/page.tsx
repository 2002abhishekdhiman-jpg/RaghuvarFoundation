"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminCausesPage() {
  return (
    <CrudPage
      module="causes"
      title="Causes"
      description="Manage donation causes shown across the site."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "slug", label: "Slug", hideInTable: true },
        { key: "short_description", label: "Short Description", hideInTable: true, type: "textarea" },
        { key: "description", label: "Description", type: "textarea", hideInTable: true, placeholder: "Full cause detail — site par show hone wala text" },
        { key: "image", label: "Image URL", hideInTable: true, placeholder: "https://…/cause.jpg" },
        { key: "nav_label", label: "Nav Dropdown Label", placeholder: "Education (khali = dropdown me na dikho)" },
        { key: "eyebrow", label: "Program Eyebrow", hideInTable: true, placeholder: "School & Learning" },
        { key: "meta_title", label: "Program Page Title", hideInTable: true, placeholder: "Give Every Child the Gift of Education." },
        {
          key: "accent",
          label: "Accent",
          type: "select",
          hideInTable: true,
          options: [
            { value: "brand", label: "Brand (orange)" },
            { value: "teal", label: "Teal" },
            { value: "rose", label: "Rose" },
            { value: "forest", label: "Forest (green)" },
          ],
        },
        {
          key: "points",
          label: "Program Points (JSON — up to 4 cards)",
          type: "textarea",
          hideInTable: true,
          placeholder: '[{"title": "Books, Bags & Uniforms", "text": "Every enrolled child gets a school kit…"}]',
        },
        {
          key: "stats",
          label: "Program Stats (JSON — up to 3 counters)",
          type: "textarea",
          hideInTable: true,
          placeholder: '[{"label": "Children Supported", "value": 2400, "suffix": ""}]',
        },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
        { key: "sort_order", label: "Sort", type: "number", hideInTable: true },
      ]}
    />
  );
}
