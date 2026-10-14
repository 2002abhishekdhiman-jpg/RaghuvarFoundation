"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminNewsletterSubscribersPage() {
  return (
    <CrudPage
      module="newsletter-subscribers"
      title="Newsletter"
      description="Newsletter subscriber list."
      canCreate={false}
      canEdit={false}
      fields={[
        { key: "email", label: "Email" },
        { key: "status", label: "Status", badge: true },
        { key: "subscribed_at", label: "Subscribed" },
      ]}
    />
  );
}
