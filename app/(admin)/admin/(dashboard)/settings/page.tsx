"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminSettingsPage() {
  return (
    <CrudPage
      module="settings"
      title="Settings"
      description="Site-wide configuration keys. Keys are immutable after creation."
      fields={[
        { key: "key", label: "Key", required: true },
        { key: "value", label: "Value", type: "textarea" },
        { key: "type", label: "Type", type: "select", options: [
          { value: "text", label: "Text" },
          { value: "number", label: "Number" },
          { value: "boolean", label: "Boolean" },
          { value: "json", label: "JSON" },
        ] },
        { key: "group", label: "Group" },
      ]}
    />
  );
}
