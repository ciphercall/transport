import React, { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/solid";

export default function ItemMovementsPrint({ jobs = [] }) {
  const componentRef = useRef(null);
  const [selectedColumns] = useState([
    "part_name",
    "part_type",
    "unit",
    "quantity",
    "batch_no",
    "unit_price",
    "total_price",
    "source",
    "is_warranty",
    "remarks",
  ]);

  const columns = [
    { key: "part_name", label: "Part Name" },
    { key: "part_type", label: "Part Type" },
    { key: "unit", label: "Unit" },
    { key: "quantity", label: "Qty" },
    { key: "batch_no", label: "Batch No" },
    { key: "unit_price", label: "Unit Price" },
    { key: "total_price", label: "Total Price" },
    { key: "source", label: "Source" },
    { key: "is_warranty", label: "Warranty" },
    { key: "remarks", label: "Remarks" },
  ];

  const renderValue = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    if (value === true) return "Yes";
    if (value === false) return "No";
    return value;
  };

  const printFn = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: "Maintenance_Report",
    removeAfterPrint: true,
  });

  return (
    <div className="p-6">
      {/* Print Button */}
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={printFn}
          disabled={jobs.length === 0}
          className={`flex items-center gap-2 rounded px-4 py-2 text-white ${
            jobs.length > 0
              ? "bg-blue-600 hover:bg-blue-700"
              : "cursor-not-allowed bg-gray-400"
          }`}
        >
          <PrinterIcon className="h-5 w-5" /> Print
        </button>
      </div>

      {/* Always render wrapper for react-to-print */}
      <div ref={componentRef}>
        {/* Even if jobs is empty, render placeholder */}
        {jobs.length === 0 && (
          <div className="border p-4 text-center text-gray-500">
            No job data found.
          </div>
        )}

        {jobs.map((job) => (
          <div key={job.id} className="page-break-after mb-10">
            <h2 className="mb-2 text-xl font-bold">
              Job No: {job.job_no} — {job.job_title}
            </h2>

            <div className="mb-4 grid grid-cols-2 gap-2 text-sm">
              <p>
                <strong>Date:</strong> {job.job_date ?? "-"}
              </p>
              <p>
                <strong>Vehicle:</strong> {job.vehicle?.tVehicleNo ?? "-"}
              </p>
              <p>
                <strong>Workshop:</strong> {job.workshop?.workshop_name ?? "-"}
              </p>
              <p>
                <strong>Priority:</strong> {job.mRequest?.priority ?? "-"}
              </p>
              <p>
                <strong>Issue:</strong> {job.issue_type ?? "-"}
              </p>
              <p>
                <strong>Status:</strong> {job.status ?? "-"}
              </p>
            </div>

            <table className="mb-4 w-full border-collapse border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  {columns
                    .filter((c) => selectedColumns.includes(c.key))
                    .map((col) => (
                      <th key={col.key} className="border px-2 py-1 text-left">
                        {col.label}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {job.details?.map((d) => (
                  <tr key={d.id} className="border-t">
                    {columns
                      .filter((c) => selectedColumns.includes(c.key))
                      .map((c) => (
                        <td key={c.key} className="border px-2 py-1">
                          {renderValue(d[c.key])}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-right text-sm">
              <p>
                <strong>Labor Cost:</strong> {job.labor_cost ?? 0}
              </p>
              <p>
                <strong>Parts Cost:</strong> {job.parts_cost ?? 0}
              </p>
              <p>
                <strong>Other Cost:</strong> {job.other_cost ?? 0}
              </p>
              <p>
                <strong>Discount:</strong> {job.discount ?? 0}
              </p>
              <p>
                <strong>Tax:</strong> {job.tax ?? 0}
              </p>
              <p className="mt-2 text-lg font-bold">
                Grand Total: {job.grand_total ?? 0}
              </p>
            </div>
          </div>
        ))}
      </div>

      <style>
        {`
          @media print {
            .page-break-after { page-break-after: always; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ccc; padding: 6px; font-size: 12px; }
            th { background: #f2f2f2; }
          }
        `}
      </style>
    </div>
  );
}
