"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminDonationsPage() {
  return (
    <CrudPage
      module="donations"
      title="Donations"
      description="Donation records — financial data is read-only."
      readOnly
      fields={[
        { key: "donation_number", label: "Receipt #", required: false },
        { key: "donor_name", label: "Donor" },
        { key: "amount", label: "Amount", money: true },
        { key: "payment_status", label: "Status", badge: true },
        { key: "donation_type", label: "Type" },
        { key: "created_at", label: "Date" },
        { key: "donor_email", label: "Email", hideInTable: true },
        { key: "donor_phone", label: "Phone", hideInTable: true },
      ]}
    />
  );
}
