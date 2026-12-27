import React from "react";

export default function MaintenanceOwnVehicleDetails({
  item,
  selectedColumns,
}) {
  const jobs = item?.jobs || [];

  if (!jobs.length) return null;

  return (
    <tr>
      <td colSpan={selectedColumns?.length || 1} className="border px-1 py-2">
        {jobs.map((job, index) => (
          <div key={job.jobId || index} className="mb-4">
            {/* ================= JOB TABLE ================= */}
            <div className="mb-1 text-xs font-semibold">Job #{index + 1}</div>

            <table className="mb-2 w-full border text-xs">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-2 py-1">Job No</th>
                  <th className="border px-2 py-1">Date</th>
                  <th className="border px-2 py-1">Status</th>
                  <th className="border px-2 py-1">Labor</th>
                  <th className="border px-2 py-1">Parts</th>
                  <th className="border px-2 py-1">Tax</th>
                  <th className="border px-2 py-1">Discount</th>
                  <th className="border px-2 py-1">Grand Total</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td className="border px-2 py-1">{job.jobNo}</td>
                  <td className="border px-2 py-1">{job.jobDate}</td>
                  <td className="border px-2 py-1">{job.status}</td>
                  <td className="border px-2 py-1">{job.laborCost}</td>
                  <td className="border px-2 py-1">{job.partsCost}</td>
                  <td className="border px-2 py-1">{job.tax}</td>
                  <td className="border px-2 py-1">{job.discount}</td>
                  <td className="border px-2 py-1 font-bold">
                    {job.grandTotal}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* ================= PARTS TABLE ================= */}
            <div className="px-4 md:px-8">
              <div className="mb-1 text-xs font-semibold">Parts Details</div>

              <table className="w-full border text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1">Part Name</th>
                    <th className="border px-2 py-1">Part Type</th>
                    <th className="border px-2 py-1">Unit</th>
                    <th className="border px-2 py-1">Qty</th>
                    <th className="border px-2 py-1">Unit Price</th>
                    <th className="border px-2 py-1">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {job.parts?.map((part, i) => (
                    <tr key={i}>
                      <td className="border px-2 py-1">{part.partName}</td>
                      <td className="border px-2 py-1">{part.partType}</td>
                      <td className="border px-2 py-1 text-center">
                        {part.unit}
                      </td>
                      <td className="border px-2 py-1 text-center">
                        {part.quantity}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {part.unitPrice}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {part.totalPrice}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </td>
    </tr>
  );
}
