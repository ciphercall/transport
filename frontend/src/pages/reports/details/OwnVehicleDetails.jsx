import React from "react";

export default function OwnVehicleDetails({ item, selectedColumns, columnCount }) {
  const trips = item?.details?.trips || [];


  if (trips.length === 0) return null;

  const formatTripTitle = (trip) => {
    return trip?.tripTitle || `Trip #${trip?.id}`;
  };

  const formatNumber = (value) => {
    return value ? Number(value).toLocaleString() : 0;
  };

  return (
    <tr className="vehicle-ledger-trip-details">
      <td className="border px-2 py-2"></td>

      <td colSpan={columnCount ? Math.max(1, columnCount - 1) : selectedColumns.length} className="border px-1 py-1">
        <div className="mb-1 font-semibold">Trip Details</div>

        <table className="w-full border-collapse text-xs">
          <thead className="text-gray-600">
            <tr>
              <th className="border px-2 py-1 text-left">Trip</th>
              <th className="border px-2 py-1 text-left">Load Date</th>
              <th className="border px-2 py-1 text-left">Unload Date</th>
              <th className="border px-2 py-1 text-left">Driver</th>
              <th className="border px-2 py-1 text-left">Helper</th>
              <th className="border px-2 py-1 text-left">Customer</th>
              <th className="border px-2 py-1 text-left">Supplier</th>
              <th className="border px-2 py-1 text-right">Qty</th>
              <th className="border px-2 py-1 text-right">T-Sup</th>
              <th className="border px-2 py-1 text-right">T-Cus</th>
              <th className="border px-2 py-1 text-right">T-Fuel</th>
              <th className="border px-2 py-1 text-right">T-Exp</th>
              <th className="border px-2 py-1 text-right">T-Inc</th>
              <th className="border px-2 py-1 text-right">Pro/Loss</th>
              {/*<th className="border px-2 py-1 text-left">Status</th>*/}
            </tr>
          </thead>

          <tbody className="text-gray-600">
            {trips.map((trip) => (
              <tr key={trip.id}>
                <td className="border px-2 py-1">
                  {formatTripTitle(trip)} | {trip.tripCode}
                </td>

                <td className="border px-2 py-1">
                  {trip.startDateTime || "-"}
                </td>

                <td className="border px-2 py-1">
                  {trip.unloadDateTime || "-"}
                </td>

                <td className="border px-2 py-1">{trip.driverName || "-"}</td>
                <td className="border px-2 py-1">{trip.helperName || "-"}</td>

                <td className="border px-2 py-1">{trip.customerName || "-"}</td>
                <td className="border px-2 py-1">{trip.supplierName || "-"}</td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(trip.qty)}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(
                    trip.financials?.expense.supplierBillExpense || 0,
                  )}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(
                    trip.financials?.income.customerBillIncome || 0,
                  )}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(trip.financials?.expense.fuelCost || 0)}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(trip.financials?.expense.totalExpense || 0)}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(trip.financials?.income.totalIncome || 0)}
                </td>

                <td className="border px-2 py-1 text-right">
                  {formatNumber(trip.financials?.profitLoss || 0)}
                </td>

                {/*<td className="border px-2 py-1 capitalize">*/}
                {/*  {trip.status || "-"}*/}
                {/*</td>*/}
              </tr>
            ))}
          </tbody>
        </table>
      </td>
    </tr>
  );
}
