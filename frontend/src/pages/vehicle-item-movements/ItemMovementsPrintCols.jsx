export const itemMovementsPrintCols = [
  { key: "id", label: "ID", default: true },
  { key: "company.nameEn", label: "Company", default: true },
  { key: "sector.name", label: "Sector", default: true },
  { key: "fromVehicle.tVehicleNo", label: "From Vehicle", default: true },
  { key: "toVehicle.tVehicleNo", label: "To Vehicle", default: true },
  { key: "module", label: "Module", default: true },
  { key: "trxCode", label: "Trx Code", default: true },
  { key: "trxType", label: "Trx Type", default: true },

  // Costs
  { key: "totals.totalQty", label: "Total Qty", default: true },
  { key: "totals.totalAmount", label: "Total Amount", default: true },

  { key: "grand_total", label: "Grand Total", default: true },
  { key: "status", label: "Status", default: true },
  { key: "approvedBy.name", label: "Approved By", default: false },

  // custom rendering required
  { key: "details", label: "Used Parts", default: true },
];
