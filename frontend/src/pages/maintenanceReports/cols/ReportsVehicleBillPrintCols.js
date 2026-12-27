export const ReportsVehicleBillPrintCols = [
  { key: "details", label: "Maintenance", default: true },

  { key: "vehicle_no", label: "Vehicle No", default: true },
  { key: "vehicle_reg_no", label: "Reg No", default: true },
  { key: "vehicle_number_plate", label: "Number Plate", default: true },

  { key: "vehicle_model_id", label: "Model", default: true },
  { key: "vehicle_color", label: "Color", default: true },
  { key: "vehicle_capacity", label: "Capacity", default: true },

  {
    key: "vehicle_fuel_type",
    label: "Fuel Type",
    default: true,
    render: (row) => row.vehicle_fuel_type?.join(", "),
  },

  { key: "vehicle_current_odometer", label: "Odometer", default: true },

  // Job Info
  { key: "total_jobs", label: "Total Jobs", default: true },
  { key: "completed_jobs", label: "Completed", default: true },
  { key: "pending_jobs", label: "Pending", default: true },

  { key: "first_job_date", label: "First Job", default: true },
  { key: "last_job_date", label: "Last Job", default: true },

  // Parts Summary
  // { key: "total_parts_count", label: "Parts Count", default: true },
  { key: "total_part_quantity", label: "Total Qty", default: true },
  { key: "total_parts_price", label: "Parts Price", default: true },

  // Status
  { key: "vehicle_status", label: "Status", default: true },


  // Cost Info
  { key: "total_parts_cost", label: "Parts Cost", default: true },
  { key: "total_labor_cost", label: "Labor Cost", default: true },
  { key: "total_other_cost", label: "Other Cost", default: true },
  { key: "total_discount", label: "Discount", default: true },
  { key: "total_tax", label: "Tax", default: true },

  {
    key: "total_grand_amount",
    label: "Grand Total",
    default: true,
  },
];

export const filtersTitles = [
  { key: "fuelType", label: "Fuel Type" },
  { key: "ownership", label: "Ownership" },
  { key: "vehicle_id", label: "Vehicle" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "tripType", label: "Trip Type" },
  { key: "search", label: "search" },
  { key: "vehicleArrangement", label: "Arrangement" },
];
