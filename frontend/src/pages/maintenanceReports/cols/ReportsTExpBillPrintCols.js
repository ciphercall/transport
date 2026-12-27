export const ReportsTExpBillPrintCols = [
  { key: "tripId", label: "Trip ID", default: false },
  { key: "tripDisplay", label: "Trip Title", default: true },
  { key: "tripType", label: "Trip Type", default: true },
  { key: "tripStatus", label: "Status", default: true },

  { key: "companyName", label: "Company", default: false },

  { key: "vehicleNo", label: "Vehicle No", default: true },
  { key: "vehicleArrangement", label: "Vehicle Type", default: true },

  { key: "driverName", label: "Driver", default: true },
  { key: "helperName", label: "Helper", default: true },

  { key: "customerName", label: "Customer", default: true },
  { key: "supplierName", label: "Supplier", default: true },

  { key: "tripVoucherNo", label: "Voucher No", default: true },

  // ✅ Important (amount always visible)
  { key: "totalAmount", label: "Amount", default: true },
];

export const filtersTitles = [
  { key: "trip_id", label: "Trip ID" },
  { key: "head_id", label: "Head" },
  { key: "customer_id", label: "Customer" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "tripType", label: "Trip Type" },
];