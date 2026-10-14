"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminMediaPage() {
  return (
    <CrudPage
      module="media"
      title="Media"
      description="Media library — files and metadata."
      fields={[
        { key: "file_name", label: "File Name", required: true },
        { key: "file_type", label: "Type" },
        { key: "category.name", label: "Category" },
        { key: "category_id", label: "Category", type: "select", optionsKey: "galleryCategories", hideInTable: true },
        { key: "file_path", label: "File URL", required: true, hideInTable: true },
        { key: "mime_type", label: "MIME Type", hideInTable: true },
        { key: "alt_text", label: "Alt Text", hideInTable: true },
        { key: "caption", label: "Caption", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
