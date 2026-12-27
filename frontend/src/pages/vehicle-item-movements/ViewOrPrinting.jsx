import React from "react";
import BackButton from "@/components/ui/BackButton.jsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";

export const View = ({ data }) => {
  const safe = (value) =>
    value !== null && value !== undefined && value !== "" ? value : "-";

  return (
    <div className="space-y-6 p-6">
      <div className="mb-4 flex justify-between">
        <h1 className="text-xl font-semibold">
          Vehicle Maintenance Job Details
        </h1>
        <BackButton link="/maintenance-types" />
      </div>
      {/* Job Summary */}
      <div className="rounded-lg bg-green-600/10 p-6 shadow">
        <h2 className="mb-4 text-2xl font-bold text-green-800">
          {safe(data?.job_no)} - {safe(data?.job_title)}
        </h2>

        <div className="grid grid-cols-1 gap-4 text-gray-700 dark:text-gray-100 md:grid-cols-2">
          <div>
            <p>
              <strong>Date:</strong> {safe(data?.job_date)}
            </p>
            <p>
              <strong>Vehicle:</strong> {safe(data?.vehicle?.tVehicleNo)}
            </p>
            <p>
              <strong>Workshop:</strong> {safe(data?.workshop?.workshop_name)}
            </p>
            <p>
              <strong>Issue Type:</strong> {safe(data?.issue_type)}
            </p>
          </div>

          <div>
            <p>
              <strong>Performed By:</strong> {safe(data?.performed_by)}
            </p>
            <p>
              <strong>Job Type:</strong> {safe(data?.job_type)}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span
                className={`rounded-full px-3 py-1 font-semibold ${
                  data?.status === "open"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {safe(data?.status)}
              </span>
            </p>
            <p>
              <strong>Description:</strong> {safe(data?.job_description)}
            </p>
          </div>
        </div>
      </div>

      {/* Costs Summary */}
      <div className="rounded-lg bg-green-600/10 p-6 shadow">
        <h3 className="mb-3 text-lg font-semibold text-green-800">Costs</h3>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <p>
            <strong>Labor:</strong> {safe(data?.labor_cost)}
          </p>
          <p>
            <strong>Parts:</strong> {safe(data?.parts_cost)}
          </p>
          <p>
            <strong>Other:</strong> {safe(data?.other_cost)}
          </p>
          <p>
            <strong>Discount:</strong> {safe(data?.discount)}
          </p>
          <p>
            <strong>Tax:</strong> {safe(data?.tax)}
          </p>

          <p className="col-span-2 md:col-span-5">
            <strong>Grand Total:</strong> {safe(data?.grand_total)}
          </p>
        </div>
      </div>

      {/* Parts Details */}
      {data?.details?.length > 0 && (
        <div className="rounded-lg bg-green-600/10 p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-green-800">
            Parts Details
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead className="bg-green-600/20 text-green-800">
                <tr>
                  <th className="border px-3 py-2">Part Name</th>
                  <th className="border px-3 py-2">Type</th>
                  <th className="border px-3 py-2">Unit</th>
                  <th className="border px-3 py-2">Quantity</th>
                  <th className="border px-3 py-2">Batch No</th>
                  <th className="border px-3 py-2">Unit Price</th>
                  <th className="border px-3 py-2">Total Price</th>
                  <th className="border px-3 py-2">Source</th>
                  <th className="border px-3 py-2">Warranty</th>
                  <th className="border px-3 py-2">Remarks</th>
                </tr>
              </thead>

              <tbody>
                {data.details.map((part) => (
                  <tr key={part.id} className="hover:bg-green-600/10">
                    <td className="border px-3 py-2">{safe(part.part_name)}</td>
                    <td className="border px-3 py-2">{safe(part.part_type)}</td>
                    <td className="border px-3 py-2">{safe(part.unit)}</td>
                    <td className="border px-3 py-2">{safe(part.quantity)}</td>
                    <td className="border px-3 py-2">{safe(part.batch_no)}</td>
                    <td className="border px-3 py-2">
                      {safe(part.unit_price)}
                    </td>
                    <td className="border px-3 py-2">
                      {safe(part.total_price)}
                    </td>
                    <td className="border px-3 py-2">{safe(part.source)}</td>
                    <td className="border px-3 py-2">
                      {part.is_warranty ? "Yes" : "No"}
                    </td>
                    <td className="border px-3 py-2">{safe(part.remarks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const Printing = ({ data }) => {
  const safe = (value) =>
    value !== null && value !== undefined && value !== "" ? value : "N/A";

  const partsTotal = Array.isArray(data.details)
    ? data.details.reduce((sum, item) => sum + Number(item.total_price || 0), 0)
    : 0;

  const grandTotal =
    Number(data?.labor_cost || 0) +
    partsTotal +
    Number(data?.other_cost || 0) -
    Number(data?.discount || 0) +
    Number(data?.tax || 0);

  return (
    <div className="text-black p-6 text-sm print:p-0">
      {/* TITLE */}
      <h2 className="mb-6 text-center text-lg font-bold uppercase">
        Maintenance Details
      </h2>

      {/* ========================= */}
      {/* JOB INFO (TOP – NO TABLE) */}
      {/* ========================= */}
      <div className="mb-6 grid grid-cols-2 gap-x-8 gap-y-2 border-b pb-4">
        <p>
          <span className="font-semibold">Job No:</span> {safe(data.job_no)}
        </p>
        <p>
          <span className="font-semibold">Job Title:</span>{" "}
          {safe(data.job_title)}
        </p>

        <p>
          <span className="font-semibold">Vehicle:</span>{" "}
          {safe(data.vehicle?.tVehicleNo)}
        </p>
        <p>
          <span className="font-semibold">Workshop:</span>{" "}
          {safe(data.workshop?.workshop_name)}
        </p>

        <p>
          <span className="font-semibold">Issue Type:</span>{" "}
          {safe(data.issue_type)}
        </p>
        <p>
          <span className="font-semibold">Status:</span>{" "}
          <span className="capitalize">{safe(data.status)}</span>
        </p>
      </div>

      {/* ========================= */}
      {/* PARTS DETAILS (ONE TABLE) */}
      {/* ========================= */}
      <div className="mb-6">
        <p className="mb-2 font-bold">Parts Details</p>

        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-gray-100 print:bg-transparent">
              <th className="border p-2 text-left">#</th>
              <th className="border p-2 text-left">Part Name</th>
              <th className="border p-2 text-left">Unit</th>
              <th className="border p-2 text-right">Qty</th>
              <th className="border p-2 text-left">Batch No</th>
              <th className="border p-2 text-right">Unit Price</th>
              <th className="border p-2 text-right">Total</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>

          <tbody>
            {data.details?.map((item, index) => (
              <tr key={index}>
                <td className="border p-2">{index + 1}</td>
                <td className="border p-2">{safe(item.part_name)}</td>
                <td className="border p-2">{safe(item.unit)}</td>
                <td className="border p-2 text-right">{safe(item.quantity)}</td>
                <td className="border p-2">
                  {Array.isArray(item.batch_no)
                    ? item.batch_no.join(", ")
                    : safe(item.batch_no)}
                </td>
                <td className="border p-2 text-right">
                  {safe(item.unit_price)}
                </td>
                <td className="border p-2 text-right">
                  {safe(item.total_price)}
                </td>
                <td className="border p-2">{safe(item.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ========================= */}
      {/* COST SUMMARY (BOTTOM) */}
      {/* ========================= */}
      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-sm space-y-2 border-t pt-4">
          <div className="flex justify-between">
            <span>Parts Cost</span>
            <span>{partsTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Labor Cost</span>
            <span>{safe(data?.labor_cost)}</span>
          </div>
          <div className="flex justify-between">
            <span>Other Cost</span>
            <span>{safe(data?.other_cost)}</span>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <span>{safe(data?.discount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{safe(data?.tax)}</span>
          </div>

          <div className="flex justify-between border-t pt-2 font-bold">
            <span>Grand Total</span>
            <span>{grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <PrintFooter
        title={["Prepared By", "Approved By", "Delivered By", "Received By"]}
      />
    </div>
  );
};
