"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminEventsPage() {
  return (
    <CrudPage
      module="events"
      title="Events"
      description="NGO events with schedule and registration settings."
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "venue", label: "Venue" },
        { key: "badge", label: "Badge", placeholder: "Education, Water, Care…" },
        { key: "start_at", label: "Starts", type: "datetime-local" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "cancelled", label: "Cancelled" },
          { value: "completed", label: "Completed" },
        ] },
        { key: "description", label: "Description", type: "textarea", hideInTable: true },
        { key: "image", label: "Image URL", hideInTable: true, placeholder: "https://…/event.jpg" },
        { key: "address", label: "Address", hideInTable: true },
        { key: "end_at", label: "Ends", type: "datetime-local", hideInTable: true },
        { key: "registration_required", label: "Registration Required", type: "checkbox", hideInTable: true },
        { key: "registration_limit", label: "Registration Limit", type: "number", hideInTable: true },
      ]}
    />
  );
}
