export const SuspenseSettlementCols = [
  { key: "id", label: "Id", default: true },

  { key: "settlement_date", label: "Date", default: true },

  { key: "tripDisplay", label: "Trip", default: true },
  { key: "loadUnload", label: "Load/Unload", default: true },
  { key: "carried", label: "D.Carried", default: true },

  { key: "employee.employeeName", label: "Driver", default: true },

  { key: "vehicle.tVehicleNo", label: "Vehicle", default: true },

  { key: "advance_amount", label: "Advance", default: true },

  { key: "expense_total", label: "Expense", default: true },
  { key: "fuel_total", label: "Fuel", default: true },

  { key: "return_amount", label: "Return", default: true },

  { key: "payable_amount", label: "Payable", default: true },

  { key: "status", label: "Status", default: true },

  { key: "details", label: "Details", default: false },
];

export const filtersTitles = [
  // { key: "trip_id", label: "Trip ID" },
  // { key: "driver_id", label: "Driver" },
  // { key: "vehicle_id", label: "Vehicle" },
  // { key: "status", label: "Status" },
  { key: "end_date", label: "End Date" },
  { key: "start_date", label: "Start Date" },
];