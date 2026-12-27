export const ReportsPumpBillPrintCols = [
  { key: "vehicleNo", label: "Vehicle No", default: true },
  { key: "vehicleArrangement", label: "V-Arrangement", default: true },
  { key: "cStatus", label: "Status", default: true },
  { key: "details", label: "Details", default: true },
  { key: "companyName", label: "companyName", default: false },
  { key: "tripCount", label: "Trip Count", default: false },
  { key: "driverCount", label: "Driver Count", default: false },
  { key: "totals.totalOdometer", label: "T-Odometer", default: true },
  { key: "totals.kmpl", label: "KMPL", default: true },
  { key: "skmpl", label: "S-KMPL", default: true },
  { key: "totals.insideFuelQty", label: "Inside Fuel Qty", default: true },
  { key: "totals.insideFuelCost", label: "inside Fuel Cost", default: true },
  { key: "totals.outsideFuelQty", label: "Outside Fuel Qty", default: true },
  { key: "totals.outsideFuelCost", label: "Outside Fuel Cost", default: true },
  { key: "totals.totalFuelQty", label: "T-Fuel Qty", default: true },
  { key: "totals.totalFuelCost", label: "T-Fuel Cost", default: true },
];

export const filtersTitles = [
  { key: "trip_id", label: "Trip ID" },
  { key: "head_id", label: "Head" },
  { key: "customer_id", label: "Customer" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "tripType", label: "Trip Type" },
];