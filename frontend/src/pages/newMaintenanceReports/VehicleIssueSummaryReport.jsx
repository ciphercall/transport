import React from "react";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { formatDate } from "@/utils/date.js";
import "./vehicleIssueSummaryReport.css";
import DetailedMaintenanceReport from "./DetailedMaintenanceReport";

const number = (value) =>
  Number(value ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const getValue = (row, key) =>
  key.split(".").reduce((value, part) => value?.[part], row);
const columns = [
  { key: "vehicle.vehicleId", label: "ID" },
  { key: "vehicle.vehicleNo", label: "Vehicle No" },
  { key: "issueCount", label: "Issue Count", numeric: true },
  { key: "materials.issued.cost", label: "Materials Cost", numeric: true },
  { key: "diesel.issued.cost", label: "Diesel Cost", numeric: true },
  { key: "totals.returnQty", label: "Return Qty", numeric: true },
  { key: "totals.returnAmount", label: "Return Amount", numeric: true },
  { key: "totals.issueCost", label: "Total Issue Cost", numeric: true },
  {
    key: "totals.withoutDiesel.netIssueCost",
    label: "Net Cost (Excl. Diesel)",
    numeric: true,
  },
  { key: "netCostWithDiesel", label: "Net Cost (Incl. Diesel)", numeric: true },
  { key: "details", label: "Issue / Return Details" },
].map((column) => ({
  ...column,
  default: true,
  render: (row) =>
    column.numeric
      ? number(getValue(row, column.key))
      : (getValue(row, column.key) ?? "—"),
}));

function SummaryFooter({ data = [], selectedColumns = [] }) {
  return (
    <tr className="bg-gray-50 font-bold">
      {columns.filter((column) => column.key !== "details" && selectedColumns.includes(column.key)).map((column, index) => {
        const key = column.key;
        return (
          <td key={key} className="border border-slate-500 px-1 py-0.5">
            {index === 0
              ? "Total:"
              : column?.numeric
                ? number(
                    data.reduce(
                      (sum, row) => sum + Number(getValue(row, key) ?? 0),
                      0,
                    ),
                  )
                : ""}
          </td>
        );
      })}
    </tr>
  );
}

function IssueDetails({ report }) {
  const groups = [
    { name: "Materials", ...report.materials },
    { name: "Diesel", ...report.diesel },
  ];
  return (
    <div className="vehicle-issue-summary-report text-slate-900">
      <p className="mb-1 font-semibold">Issue / Return Details</p>
      <table className="vehicle-issue-table w-full border-collapse">
        <thead>
          <tr>
            <th rowSpan={2}>Category</th>
            <th colSpan={3}>Issued</th>
            <th colSpan={3}>Returned</th>
            <th rowSpan={2}>Net Cost</th>
          </tr>
          <tr>
            <th>Lines</th>
            <th>Qty</th>
            <th>Cost</th>
            <th>Lines</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {groups.map(({ name, issued = {}, returned = {} }) => (
            <tr key={name}>
              <td>{name}</td>
              {[
                issued.lines,
                issued.qty,
                issued.cost,
                returned.lines,
                returned.qty,
                returned.amount,
                Number(issued.cost ?? 0) - Number(returned.amount ?? 0),
              ].map((value, index) => (
                <td key={index} className="text-right">
                  {number(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function VehicleIssueSummaryReport({ report }) {
  if (Array.isArray(report.issues)) return <DetailedMaintenanceReport report={report} />;
  const row = {
    ...report,
    netCostWithDiesel:
      report.totals?.withDiesel?.netCost ?? report.totals?.netCost,
  };
  const period = report.period || {};
  const periodText =
    period.from || period.to
      ? `${period.from ? formatDate(period.from) : "All dates"}${period.to ? ` to ${formatDate(period.to)}` : ""}`
      : "All dates";
  return (
    <PrintTable
      documentTitle="Vehicle Maintenance Issue Summary"
      columns={columns}
      data={[row]}
      filters={{
        vehicleNo: report.vehicle?.vehicleNo,
        vehicleId: report.vehicle?.vehicleId,
        period: periodText,
      }}
      filtersTitles={[
        { key: "vehicleNo", label: "Vehicle", render: (value) => value },
        { key: "vehicleId", label: "ID", render: (value) => value },
        { key: "period", label: "Period", render: (value) => value },
      ]}
      tableClassName="vehicle-issue-summary-table"
      renderDetails={(item) => <IssueDetails report={item} />}
      detailsColumnKey="details"
      tableFooter={<SummaryFooter />}
      footer={{
        className: "grid-cols-3",
        title: ["Prepared By", "Approved By", "Checked By"],
      }}
    />
  );
}
