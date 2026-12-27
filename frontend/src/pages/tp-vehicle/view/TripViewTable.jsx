import React from "react";
import { formatDateTime } from "@/utils/date";
import Checkbox from "@/components/ui/Checkbox.jsx";

export default function TripViewTable({
  data,
  checkData,
  handleCheckboxChange,
}) {
  const trips = data?.data[0]?.details?.trips;

  console.log("trips", trips);

  // ✅ CALCULATE TOTALS
  const totals = trips?.reduce(
    (acc, trip) => {
      const f = trip.financials || {};

      acc.qty += Number(trip?.qty || 0);
      acc.tSup += Number(f?.expense?.supplierBillExpense || 0);
      acc.tCus += Number(f?.income?.customerBillIncome || 0);
      acc.tFuel += Number(f?.fuel?.totalFuelCost || 0);
      acc.tExp += Number(f?.expense?.tripExpense || 0);
      acc.tInc += Number(f?.income?.totalIncome || 0);
      acc.profit += Number(f?.profitLoss || 0);

      return acc;
    },
    {
      qty: 0,
      tSup: 0,
      tCus: 0,
      tFuel: 0,
      tExp: 0,
      tInc: 0,
      profit: 0,
    },
  );

  const format = (num) => `৳${Number(num).toLocaleString()}`;

  return (
    <div className="mt-8 rounded-lg border border-emerald-600 bg-emerald-600/10 p-2 shadow-xl md:p-6">
      <div className="flex items-center justify-between">
        <div className="mb-4 flex items-center gap-4">
          <h2 className="text-lg font-semibold">Trip Summary</h2>
          <span>|</span>
          <div>
            <Checkbox
              label={"Is Printing"}
              value={checkData.tripSummary}
              name="tripSummary"
              id="tripSummary"
              onChange={handleCheckboxChange}
              labelClass="text-base text-gray-800 tracking-wide dark:text-white"
              activeClass="ring-success-500 bg-success-500 text-success-500 "
            />
          </div>
        </div>
        <div className="flex gap-4">
          {data.data[0].draft && (
            <p className="rounded bg-amber-700 px-2 py-1 text-sm text-gray-100">
              Draft: {data.data[0].draft}
            </p>
          )}
          {data.data[0].inTransit && (
            <p className="rounded bg-amber-700 px-2 py-1 text-sm text-gray-100">
              In Transit: {data.data[0].inTransit}
            </p>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border text-xs">
          <thead className="bg-green-600/20 text-left">
            <tr>
              <th className="p-2">Trip</th>
              <th className="p-2">Load Date</th>
              <th className="p-2">Unload Date</th>
              <th className="p-2">Driver</th>
              <th className="p-2">Helper</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Supplier</th>
              <th className="p-2">Qty</th>
              <th className="p-2">T-Sup</th>
              <th className="p-2">T-Cus</th>
              <th className="p-2">T-Fuel</th>
              <th className="p-2">T-Exp</th>
              <th className="p-2">T-Inc</th>
              <th className="p-2">Pro/Loss</th>
            </tr>
          </thead>

          <tbody>
            {trips?.map((trip) => {
              const f = trip.financials;

              return (
                <tr key={trip.id} className="border-t">
                  <td className="p-2 font-medium">
                    {trip.tripTitle} | {trip.tripCode}
                  </td>
                  <td className="p-2">{formatDateTime(trip.startDateTime)}</td>
                  <td className="p-2">{formatDateTime(trip.unloadDateTime)}</td>
                  <td className="p-2">{trip.driverName}</td>
                  <td className="p-2">{trip.helperName}</td>
                  <td className="p-2">{trip.customerName}</td>
                  <td className="p-2">{trip.supplierName}</td>

                  <td className="p-2">{trip.qty}</td>
                  <td className="p-2">
                    {format(f?.expense?.supplierBillExpense)}
                  </td>
                  <td className="p-2">
                    {format(f?.income?.customerBillIncome)}
                  </td>
                  <td className="p-2">{format(f?.fuel?.totalFuelCost)}</td>
                  <td className="p-2">{format(f?.expense?.tripExpense)}</td>
                  <td className="p-2">{format(f?.income?.totalIncome)}</td>

                  <td
                    className={`p-2 font-semibold ${
                      f?.profitLoss >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {format(f?.profitLoss)}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* ✅ FOOTER TOTAL */}
          <tfoot className="bg-green-600/10 font-semibold">
            <tr>
              <td colSpan="7" className="p-2 text-right">
                Total
              </td>

              <td className="p-2">{totals?.qty}</td>
              <td className="p-2">{format(totals?.tSup)}</td>
              <td className="p-2">{format(totals?.tCus)}</td>
              <td className="p-2">{format(totals?.tFuel)}</td>
              <td className="p-2">{format(totals?.tExp)}</td>
              <td className="p-2">{format(totals?.tInc)}</td>

              <td
                className={`p-2 ${
                  totals?.profit >= 0 ? "text-green-700" : "text-red-700"
                }`}
              >
                {format(totals?.profit)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
