import React from "react";

export default function FuelDetails({ item, selectedColumns }) {
  const inside = item?.details?.insideFuel;
  const outside = item?.details?.outsideFuel;
  const totals = item?.totals;

  const sections = [inside, outside].filter(Boolean);

  if (!sections.length) return null;

  return (
    <tr>
      <td colSpan={selectedColumns.length} className="border pr-1 pl-6 py-1">
        {sections.map((section, idx) => {
          const fuels = section?.fuelSummary || [];

          return (
            <div key={idx} className="mb-4">
              <div className="mb-1 text-gray-950 font-semibold">
                {fuels?.[0]?.sourceLabel}
              </div>

              <table className="w-full border-collapse text-gray-700 text-xs">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border px-2 py-1">Date</th>
                    <th className="border px-2 py-1">Voucher</th>
                    <th className="border px-2 py-1">Vehicle</th>
                    <th className="border px-2 py-1">Trip</th>
                    <th className="border px-2 py-1">Driver</th>
                    <th className="border px-2 py-1">Fuel</th>
                    <th className="border px-2 py-1 text-right">Qty</th>
                    <th className="border px-2 py-1 text-right">Price</th>
                    <th className="border px-2 py-1 text-right">Amount</th>
                    <th className="border px-2 py-1">Note</th>
                  </tr>
                </thead>

                <tbody>
                  {fuels.map((fuel) => (
                    <tr key={fuel.id}>
                      <td className="border px-2 py-1">{fuel.fuelDate}</td>
                      <td className="border px-2 py-1">{fuel.voucherNo}</td>
                      <td className="border px-2 py-1">{fuel.vehicleNo}</td>
                      <td className="border px-2 py-1">[{fuel.tripCode}] {fuel.tripTitle}</td>
                      <td className="border px-2 py-1">{fuel.driverName}</td>
                      <td className="border px-2 py-1">
                        {fuel.fuelName || fuel.productName}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {fuel.fuelQty}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {fuel.unitPrice}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {fuel.totalAmount}
                      </td>
                      <td className="border px-2 py-1">{fuel.note || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </td>
    </tr>
  );
}
