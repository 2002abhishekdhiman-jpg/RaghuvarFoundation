"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminContactMessagesPage() {
  return (
    <CrudPage
      module="contact-messages"
      title="Contact Messages"
      description="Messages from the public contact form."
      canCreate={false}
      fields={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "subject", label: "Subject" },
        { key: "status", label: "Status", badge: true },
        { key: "created_at", label: "Date" },
        { key: "phone", label: "Phone", hideInTable: true },
        { key: "message", label: "Message", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
