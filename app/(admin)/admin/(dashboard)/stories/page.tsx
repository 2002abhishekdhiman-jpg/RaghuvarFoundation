"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminStoriesPage() {
  return (
    <CrudPage
      module="stories"
      title="Stories"
      description="Success stories and impact stories."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "cause.title", label: "Cause" },
        { key: "published_at", label: "Published" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "archived", label: "Archived" },
        ] },
        { key: "cause_id", label: "Cause", type: "select", optionsKey: "causes", hideInTable: true },
        { key: "excerpt", label: "Excerpt", type: "textarea", hideInTable: true },
        { key: "content", label: "Content", type: "textarea", hideInTable: true },
        { key: "cover_image", label: "Cover Image URL", hideInTable: true },
      ]}
    />
  );
}
