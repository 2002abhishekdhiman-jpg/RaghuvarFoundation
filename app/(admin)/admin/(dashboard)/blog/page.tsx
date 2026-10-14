"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminBlogPage() {
  return (
    <CrudPage
      module="blog"
      title="Blog"
      description="Write and publish blog posts."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "author.name", label: "Author" },
        { key: "category.name", label: "Category" },
        { key: "published_at", label: "Published" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "archived", label: "Archived" },
        ] },
        { key: "category_id", label: "Category", type: "select", optionsKey: "blogCategories", hideInTable: true },
        { key: "excerpt", label: "Excerpt", type: "textarea", hideInTable: true },
        { key: "content", label: "Content", type: "textarea", hideInTable: true },
        { key: "cover_image", label: "Cover Image URL", hideInTable: true },
      ]}
    />
  );
}
