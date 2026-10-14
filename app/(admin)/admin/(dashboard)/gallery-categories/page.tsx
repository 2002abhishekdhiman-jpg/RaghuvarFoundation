"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminGalleryCategoriesPage() {
  return (
    <CrudPage
      module="gallery-categories"
      title="Gallery Categories"
      description="Categories used to organise gallery images."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug" },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
