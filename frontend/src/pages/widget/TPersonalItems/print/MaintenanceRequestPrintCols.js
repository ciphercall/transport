export const MaintenanceRequestPrintCols = [
  { key: "id", label: "ID", default: true },
  { key: "vehicle.tVehicleNo", label: "Vehicle No", default: true },
  { key: "employee.employeeName", label: "Employee Name", default: true },
  { key: "employee.employeeId", label: "Employee ID", default: false },
  { key: "workshop.workshop_name", label: "Workshop", default: false },
  { key: "request_date", label: "Request Date", default: true },
  { key: "issue_type", label: "Issue Type", default: true },
  { key: "description", label: "Description", default: false },
  { key: "priority", label: "Priority", default: true },
  { key: "status", label: "Status", default: true },
  {
    key: "requested_parts",
    label: "Requested Parts",
    default: true,
    format: (parts) => {
      if (!Array.isArray(parts)) return "-"; // ✅ safe check
      return parts.map((p) => `${p.part} (${p.qty})`).join(", ");
    },
  },
  { key: "estimated_cost", label: "Estimated Cost", default: true },
  { key: "approval_note", label: "Approval Note", default: false },
  { key: "cr_by", label: "Created By", default: false },
  { key: "app_by", label: "Approved By", default: false },
  { key: "created_at", label: "Created At", default: false },
];
