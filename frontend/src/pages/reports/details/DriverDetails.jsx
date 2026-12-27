import React from "react";

export default function DriverDetails({ item }) {
  const details = item?.details || [];

  if (!details.length) return null;

  return (
    <tr>
      <td colSpan="100%" className="border bg-gray-50 px-2 py-3">
        <div className="mb-2 font-bold text-gray-700">
          Trip Details ({details.length})
        </div>

        <table className="w-full border-collapse text-xs">
          {/* HEADER */}
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1 text-left">Trip Code</th>
              <th className="border px-2 py-1 text-left">Title</th>
              <th className="border px-2 py-1 text-left">Driver</th>
              <th className="border px-2 py-1 text-left">Vehicle</th>
              <th className="border px-2 py-1 text-left">Customer</th>
              <th className="border px-2 py-1 text-left">Supplier</th>
              <th className="border px-2 py-1 text-left">Goods</th>
              <th className="border px-2 py-1 text-right">Qty</th>
              <th className="border px-2 py-1 text-left">Status</th>
              <th className="border px-2 py-1 text-left">Start</th>
              <th className="border px-2 py-1 text-left">Unload</th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {details.map((d, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{d.tripCode || "-"}</td>

                <td className="border px-2 py-1">{d.tripTitle || "-"}</td>

                <td className="border px-2 py-1">{d.driverName || "-"}</td>

                <td className="border px-2 py-1">{d.vehicleNo || "-"}</td>

                <td className="border px-2 py-1">{d.customerName || "-"}</td>

                <td className="border px-2 py-1">{d.supplierName || "-"}</td>

                <td className="border px-2 py-1">{d.goods || "-"}</td>

                <td className="border px-2 py-1 text-right">
                  {d.tripQty || 0}
                </td>

                <td className="border px-2 py-1 capitalize">
                  {d.tripStatus || "-"}
                </td>

                <td className="border px-2 py-1">
                  {d.tripStartDateTime || "-"}
                </td>

                <td className="border px-2 py-1">
                  {d.tripUnloadDateTime || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </td>
    </tr>
  );
}
