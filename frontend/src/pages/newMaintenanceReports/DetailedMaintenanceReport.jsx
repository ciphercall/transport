import React from "react";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import "./vehicleIssueSummaryReport.css";

const numeric = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const money = (value) =>
  numeric(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const qty = (value) =>
  numeric(value).toLocaleString("en-US", { maximumFractionDigits: 3 });
const sum = (rows, field) =>
  rows.reduce(
    (total, row) => total + Math.round(numeric(row?.[field]) * 100),
    0,
  ) / 100;

export function maintenanceIssueTotals(report) {
  const issues = report.issues || [];
  const gross =
    report.pageTotals?.issueCost ??
    sum(
      issues.map((issue) => issue.totals),
      "issueCost",
    );
  const returned =
    report.pageTotals?.returnAmount ??
    sum(
      issues.map((issue) => issue.totals),
      "returnAmount",
    );
  return {
    gross: numeric(gross),
    diesel: numeric(
      report.pageTotals?.dieselCost ??
        sum(
          issues.map((issue) => issue.totals),
          "dieselCost",
        ),
    ),
    returned: numeric(returned),
    net: Math.round((numeric(gross) - numeric(returned)) * 100) / 100,
  };
}

export function MaintenanceIssueLines({ report }) {
  const totals = maintenanceIssueTotals(report);
  const quantities = (field) => {
    const units = new Map();
    for (const issue of report.issues || [])
      for (const item of issue.items || []) {
        const unit = item.unit || "—";
        units.set(unit, (units.get(unit) || 0) + numeric(item[field]));
      }
    return [...units].map(([unit, value]) => (
      <div key={unit}>
        {qty(value)} {unit}
      </div>
    ));
  };
  return (
    <div className="maintenance-issue-list">
      <p className="mb-1 font-semibold">Issue / Item / Return Details</p>
      <table className="maintenance-issue-lines">
        <thead>
          <tr>
            {[
              "Issue / Date / Status",
              "Item / Batch / Serial / Returns",
              "Unit",
              "Issued Qty",
              "Unit Cost",
              "Issue Cost",
              "Return Qty",
              "Return Amount",
              "Net Cost",
            ].map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(report.issues || []).flatMap((issue, issueIndex) => {
            const items = issue.items?.length ? issue.items : [null];
            return items.map((item, itemIndex) => (
              <tr key={`${issue.issueNo || issueIndex}-${itemIndex}`}>
                {itemIndex === 0 && (
                  <td rowSpan={items.length} className="maintenance-issue-info">
                    <strong>{issue.issueNo || "—"}</strong>{" "}
                    <span>· {issue.issueDate || "—"}</span>
                    <div>
                      {issue.status || "—"} · {issue.sector || "—"}
                    </div>
                    <small>
                      Driver: {issue.driverId ?? "—"} · Mechanic:{" "}
                      {issue.mechanicId ?? "—"}
                      {" · "}Odo:{" "}
                      {issue.oddoMeter == null ? "—" : qty(issue.oddoMeter)}
                    </small>
                  </td>
                )}
                <td className="maintenance-item-info">
                  <strong>{item?.productName || "No item details"}</strong>
                  {item && (
                    <>
                      <div className="maintenance-item-meta">
                        ID: {item.productId ?? "—"} ·{" "}
                        {item.isDiesel ? "Diesel" : "Material"}
                        {item.batchNo && <> · Batch: {item.batchNo}</>}
                        {item.lotNo && <> · Lot: {item.lotNo}</>}
                        {item.serialNo && <div>Serial: {item.serialNo}</div>}
                      </div>
                      {(item.returns || []).map((returned, index) => (
                        <div
                          className="maintenance-return-line"
                          key={returned.returnNo || index}
                        >
                          Return: {returned.returnNo || "—"} ·{" "}
                          {returned.returnDate || "—"} · Qty{" "}
                          {qty(returned.returnedQty)} · ৳{" "}
                          {money(returned.amount)}
                          {returned.reason && <> · {returned.reason}</>}
                          {returned.remarks && <> · {returned.remarks}</>}
                        </div>
                      ))}
                    </>
                  )}
                </td>
                <td>{item?.unit || "—"}</td>
                <td>{item ? qty(item.issuedQty) : "—"}</td>
                <td>{item ? money(item.unitCost) : "—"}</td>
                <td>{money(item?.issueCost ?? issue.totals?.issueCost)}</td>
                <td>{item ? qty(item.returnedQty) : "—"}</td>
                <td>
                  {money(item?.returnedAmount ?? issue.totals?.returnAmount)}
                </td>
                <td>
                  {money(
                    numeric(item?.issueCost ?? issue.totals?.issueCost) -
                      numeric(
                        item?.returnedAmount ?? issue.totals?.returnAmount,
                      ),
                  )}
                </td>
              </tr>
            ));
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total</td>
            <td className="maintenance-number">{quantities("issuedQty")}</td>
            <td>—</td>
            <td className="maintenance-number">{money(totals.gross)}</td>
            <td className="maintenance-number">{quantities("returnedQty")}</td>
            <td className="maintenance-number">{money(totals.returned)}</td>
            <td className="maintenance-number">{money(totals.net)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function DetailedTotalsFooter({ data = [], selectedColumns = [] }) {
  const keys = [
    "vehicleId",
    "vehicleNo",
    "issueCount",
    "gross",
    "diesel",
    "returned",
    "net",
  ].filter((key) => selectedColumns.includes(key));
  return (
    <tr className="maintenance-report-totals">
      {keys.map((key, index) => (
        <td key={key}>
          {index === 0
            ? "Total:"
            : key === "issueCount"
              ? qty(data.reduce((sum, row) => sum + numeric(row.issueCount), 0))
              : ["gross", "diesel", "returned", "net"].includes(key)
                ? money(data.reduce((sum, row) => sum + numeric(row[key]), 0))
                : ""}
        </td>
      ))}
    </tr>
  );
}

export default function DetailedMaintenanceReport({ report }) {
  const totals = maintenanceIssueTotals(report);
  const row = {
    vehicleId: report.vehicle?.vehicleId,
    vehicleNo: report.vehicle?.vehicleNo,
    issueCount: report.issues.length,
    ...totals,
    report,
  };
  const columns = [
    { key: "vehicleId", label: "Vehicle ID" },
    { key: "vehicleNo", label: "Vehicle No" },
    { key: "issueCount", label: "Issues" },
    ...[
      ["gross", "Gross Issue Cost"],
      ["diesel", "Diesel Cost (Included)"],
      ["returned", "Return Amount"],
      ["net", "Net Issue Cost"],
    ].map(([key, label]) => ({
      key,
      label,
      render: (item) => money(item[key]),
    })),
    { key: "details", label: "Issue / Item / Return Details" },
  ].map((column) => ({ ...column, default: true }));
  return (
    <PrintTable
      documentTitle="Vehicle Maintenance Issue Summary"
      columns={columns}
      data={[row]}
      tableClassName="maintenance-issue-report"
      detailsColumnKey="details"
      renderDetails={() => <MaintenanceIssueLines report={report} />}
      tableFooter={<DetailedTotalsFooter />}
      printSummary={`Gross: ৳ ${money(totals.gross)} − Returns: ৳ ${money(totals.returned)} = Net: ৳ ${money(totals.net)}`}
      filters={{
        vehicleNo: report.vehicle?.vehicleNo,
        vehicleId: report.vehicle?.vehicleId,
        period: `${report.period?.from || "All dates"}${report.period?.to ? ` to ${report.period.to}` : ""}`,
        type: report.type || "all",
      }}
      filtersTitles={[
        { key: "vehicleNo", label: "Vehicle", render: (value) => value },
        { key: "vehicleId", label: "ID", render: (value) => value },
        { key: "period", label: "Period", render: (value) => value },
        { key: "type", label: "Type", render: (value) => value },
      ]}
      footer={{
        className: "grid-cols-3",
        title: ["Prepared By", "Approved By", "Checked By"],
      }}
    />
  );
}
