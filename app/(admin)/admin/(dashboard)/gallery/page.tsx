"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminGalleryPage() {
  return (
    <CrudPage
      module="gallery"
      title="Gallery"
      description="Photo gallery entries shown on the site."
      fields={[
        { key: "title", label: "Title" },
        { key: "category.name", label: "Category" },
        { key: "file_path", label: "Image URL" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ] },
        { key: "category_id", label: "Category", type: "select", optionsKey: "galleryCategories", hideInTable: true },
        { key: "caption", label: "Caption", type: "textarea", hideInTable: true },
        { key: "alt_text", label: "Alt Text", hideInTable: true },
        { key: "sort_order", label: "Sort Order", type: "number", hideInTable: true },
      ]}
    />
  );
}
