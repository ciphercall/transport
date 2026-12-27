export const maintenancePrintCols = [
  { key: "id", labelKey: "id", label: "ID", default: true },
  { key: "job_no", labelKey: "job_no", label: "Job No", default: true },
  {
    key: "job_title",
    labelKey: "job_title",
    label: "Job Title",
    default: true,
  },
  { key: "job_date", labelKey: "job_date", label: "Job Date", default: true },
  {
    key: "vehicle.tVehicleNo",
    labelKey: "vehicle_no",
    label: "Vehicle No",
    default: true,
  },
  {
    key: "maintenanceOdometer",
    labelKey: "odometer",
    label: "Odometer",
    default: true,
  },
  {
    key: "mRequest.priority",
    labelKey: "priority",
    label: "Priority",
    default: true,
  },
  { key: "sector.name", labelKey: "sector", label: "Sector", default: true },
  {
    key: "workshop.workshop_name",
    labelKey: "workshop",
    label: "Workshop",
    default: true,
  },

  // Costs
  {
    key: "labor_cost",
    labelKey: "labor_cost",
    label: "Labor Cost",
    default: true,
  },
  {
    key: "parts_cost",
    labelKey: "parts_cost",
    label: "Parts Cost",
    default: true,
  },
  {
    key: "other_cost",
    labelKey: "other_cost",
    label: "Other Cost",
    default: false,
  },
  { key: "discount", labelKey: "discount", label: "Discount", default: false },
  { key: "tax", labelKey: "tax", label: "Tax", default: false },

  {
    key: "grand_total",
    labelKey: "grand_total",
    label: "Grand Total",
    default: true,
  },
  {
    key: "issueType",
    label: "Issue Type",
    labelKey: "issue_type",
    default: true,
    render: (row) => {
      if (!Array.isArray(row.issueType)) return "-";

      return row.issueType
        .map((item) => `${item.name} [${item.code}]`)
        .join(", ");
    },
  },
  { key: "status", labelKey: "status", label: "Status", default: true },
  { key: "cr_by", labelKey: "created_by", label: "Created By", default: false },
  {
    key: "app_by",
    labelKey: "approved_by",
    label: "Approved By",
    default: false,
  },

  // custom rendering required
  {
    key: "details",
    labelKey: "used_parts",
    label: "Used Parts",
    default: true,
  },
];
