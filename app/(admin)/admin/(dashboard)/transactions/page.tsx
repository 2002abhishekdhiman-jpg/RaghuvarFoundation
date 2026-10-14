"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminTransactionsPage() {
  return (
    <CrudPage
      module="transactions"
      title="Transactions"
      description="Gateway payment transactions — read-only audit view."
      readOnly
      fields={[
        { key: "gateway_order_id", label: "Order ID" },
        { key: "gateway", label: "Gateway" },
        { key: "amount", label: "Amount", money: true },
        { key: "status", label: "Status", badge: true },
        { key: "paid_at", label: "Paid At" },
        { key: "gateway_payment_id", label: "Payment ID", hideInTable: true },
      ]}
    />
  );
}
