export const ReportsCostWisePrintCols = [
  { key: "job_no", label: "Job No", default: true },
  { key: "job_date", label: "Date", default: true },

  { key: "vehicle_no", label: "Vehicle No", default: true },
  { key: "vehicle_reg_no", label: "Reg No", default: false },

  { key: "issue_type_name", label: "Issue Type", default: true },

  { key: "mechanic_name", label: "Mechanic", default: true },
  { key: "workshop_name", label: "Workshop", default: false },

  { key: "cost_level", label: "Cost Level", default: true },
  { key: "labor_cost", label: "Labor Cost", default: true },
  { key: "parts_cost", label: "Parts Cost", default: true },
  { key: "other_cost", label: "Other Cost", default: false },

  { key: "tax", label: "Tax", default: true },
  { key: "discount", label: "Discount", default: true },

  { key: "total_parts_price", label: "Parts Total", default: true },
  { key: "grand_total", label: "Grand Total", default: true },
];

export const filtersTitles = [
  { key: "trip_id", label: "Trip ID" },
  { key: "head_id", label: "Head" },
  { key: "customer_id", label: "Customer" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "tripType", label: "Trip Type" },
];