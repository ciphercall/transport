export const MaintenanceRequestPrintCols = [
  { key: "id", label: "ID", labelKey: "maintenanceRequest.id", default: true },
  { key: "vehicle.tVehicleNo", label: "Vehicle No", labelKey: "maintenanceRequest.vehicle_no", default: true },
  { key: "maintenanceOdometer", label: "Odometer", labelKey: "maintenanceRequest.odometer", default: true },
  { key: "employee.employeeName", label: "Employee Name", labelKey: "maintenanceRequest.employee_name", default: true },
  { key: "employee.employeeId", label: "Employee ID", labelKey: "maintenanceRequest.employee_id", default: false },
  { key: "workshop.workshop_name", label: "Workshop", labelKey: "maintenanceRequest.workshop", default: false },
  { key: "request_date", label: "Request Date", labelKey: "maintenanceRequest.request_date", default: true },
  {
    key: "issueType",
    label: "Issue Type",
    labelKey: "maintenanceRequest.issue_type",
    default: true,
    format: (parts) => {
      if (!Array.isArray(parts)) return "-"; // ✅ safe check
      return parts.map((p) => `${p.name} [${p.code}]`).join(", ");
    },
  },
  { key: "description", label: "Description", labelKey: "maintenanceRequest.description", default: false },
  { key: "priority", label: "Priority", labelKey: "maintenanceRequest.priority", default: true },
  { key: "status", label: "Status", labelKey: "maintenanceRequest.status", default: true },
  {
    key: "requested_parts",
    label: "Requested Parts",
    labelKey: "maintenanceRequest.requested_parts",
    default: true,
    format: (parts) => {
      if (!Array.isArray(parts)) return "-"; // ✅ safe check
      return parts.map((p) => `${p.name} (${p.qty})`).join(", ");
    },
  },
  { key: "estimated_cost", label: "Estimated Cost", labelKey: "maintenanceRequest.estimated_cost", default: true },
  { key: "approval_note", label: "Approval Note", labelKey: "maintenanceRequest.approval_note", default: false },
  { key: "cr_by", label: "Created By", labelKey: "maintenanceRequest.created_by", default: false },
  { key: "app_by", label: "Approved By", labelKey: "maintenanceRequest.approved_by", default: false },
  { key: "created_at", label: "Created At", labelKey: "maintenanceRequest.created_at", default: false },
];
