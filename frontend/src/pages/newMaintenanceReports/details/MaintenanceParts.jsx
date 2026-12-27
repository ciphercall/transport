import React from "react";

export default function MaintenanceParts({ item }) {
  const parts = item?.parts || [];

  return (
    <tr>
      <td colSpan="100%" className="border bg-gray-50 px-2 py-3">
        <div className="mb-2 font-bold text-gray-700">Parts Details</div>

        <table className="w-full border-collapse text-xs">
          {/* HEADER */}
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border px-2 py-1">#</th>
              <th className="border px-2 py-1">Part Name</th>
              <th className="border px-2 py-1">Batch No</th>
              <th className="border px-2 py-1">Unit</th>
              <th className="border px-2 py-1">Qty</th>
              <th className="border px-2 py-1">Unit Price</th>
              <th className="border px-2 py-1">Total</th>
              <th className="border px-2 py-1">Source</th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {parts.length > 0 ? (
              parts.map((part, index) => {
                let batchNo = "-";
                try {
                  batchNo = JSON.parse(part.batchNo)?.join(", ");
                } catch {
                  batchNo = part.batchNo || "-";
                }

                return (
                  <tr key={index} className="border-t">
                    <td className="border px-2 py-1">{index + 1}</td>
                    <td className="border px-2 py-1">{part.partName || "-"}</td>
                    <td className="border px-2 py-1">{batchNo}</td>
                    <td className="border px-2 py-1">{part.unit}</td>
                    <td className="border px-2 py-1">{part.quantity}</td>
                    <td className="border px-2 py-1">
                      {Number(part.unitPrice).toFixed(2)}
                    </td>
                    <td className="border px-2 py-1 font-medium">
                      {Number(part.totalPrice).toFixed(2)}
                    </td>
                    <td className="border px-2 py-1 capitalize">
                      {part.source}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="py-2 text-center text-gray-500">
                  No parts found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </td>
    </tr>
  );
}
