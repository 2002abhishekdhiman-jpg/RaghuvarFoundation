"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminCampaignsPage() {
  return (
    <CrudPage
      module="campaigns"
      title="Campaigns"
      description="Fundraising campaigns per cause with goals and progress."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "cause.title", label: "Cause" },
        { key: "branch.name", label: "Branch" },
        { key: "goal_amount", label: "Goal (₹)", type: "number", money: true, required: true },
        { key: "raised_amount", label: "Raised (₹)", money: true },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "closed", label: "Closed" },
        ] },
        { key: "cause_id", label: "Cause", type: "select", optionsKey: "causes", required: true, hideInTable: true },
        { key: "branch_id", label: "Branch", type: "select", optionsKey: "branches", hideInTable: true },
        { key: "short_description", label: "Short Description", type: "textarea", hideInTable: true },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "start_date", label: "Start Date", type: "date", hideInTable: true },
        { key: "end_date", label: "End Date", type: "date", hideInTable: true },
        { key: "is_featured", label: "Featured", type: "checkbox", hideInTable: true },
        { key: "is_urgent", label: "Urgent", type: "checkbox", hideInTable: true },
      ]}
    />
  );
}
