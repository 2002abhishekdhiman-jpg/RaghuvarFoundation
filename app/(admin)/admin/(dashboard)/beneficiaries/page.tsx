"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminBeneficiariesPage() {
  return (
    <CrudPage
      module="beneficiaries"
      title="Beneficiaries"
      description="Sensitive beneficiary records — branch scoped access."
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "program", label: "Program" },
        { key: "branch.name", label: "Branch" },
        { key: "city", label: "City" },
        { key: "status", label: "Status", type: "select", badge: true, options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
          { value: "graduated", label: "Graduated" },
        ] },
        { key: "branch_id", label: "Branch", type: "select", optionsKey: "branches", hideInTable: true },
        { key: "type", label: "Type", hideInTable: true },
        { key: "gender", label: "Gender", type: "select", hideInTable: true, options: [
          { value: "male", label: "Male" },
          { value: "female", label: "Female" },
          { value: "other", label: "Other" },
        ] },
        { key: "dob", label: "Date of Birth", type: "date", hideInTable: true },
        { key: "phone", label: "Phone", hideInTable: true },
        { key: "address", label: "Address", hideInTable: true },
        { key: "state", label: "State", hideInTable: true },
        { key: "notes", label: "Notes", type: "textarea", hideInTable: true },
      ]}
    />
  );
}
