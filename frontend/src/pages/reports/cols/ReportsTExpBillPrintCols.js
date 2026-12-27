import React from "react";

const group = (fields) => (row) => React.createElement(
  "div", { className: "space-y-0.5 text-left leading-tight" },
  fields.filter(([, key]) => row[key] !== null && row[key] !== undefined && row[key] !== "")
    .map(([label, key]) => React.createElement("div", { key },
      React.createElement("span", { className: "font-semibold" }, `${label}: `),
      String(row[key]),
    )),
);

export const ReportsTExpBillPrintCols = [
  { key: "tripDisplay", label: "Trip Information", default: true,
    render: group([["Trip", "tripDisplay"], ["Type", "tripType"], ["Status", "tripStatus"]]) },
  { key: "companyName", label: "Company", default: false },
  { key: "vehicleNo", label: "Vehicle", default: true,
    render: group([["No", "vehicleNo"], ["Type", "vehicleTypeLabel"]]) },
  { key: "driverName", label: "Driver / Helper", default: true,
    render: group([["Driver", "driverName"], ["Helper", "helperName"]]) },
  { key: "customerName", label: "Customer / Supplier", default: true,
    render: group([["Customer", "customerName"], ["Supplier", "supplierName"]]) },
  { key: "expenseHeadName", label: "Expense Details", default: true,
    render: group([["Head", "expenseHeadName"], ["Voucher", "voucherNo"], ["Date", "expenseDate"]]) },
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
