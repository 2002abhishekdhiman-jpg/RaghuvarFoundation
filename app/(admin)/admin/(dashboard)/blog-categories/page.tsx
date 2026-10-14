"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminBlogCategoriesPage() {
  return (
    <CrudPage
      module="blog-categories"
      title="Blog Categories"
      description="Categories used to organise blog posts."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug" },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
