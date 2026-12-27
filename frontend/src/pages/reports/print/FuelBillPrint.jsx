import React from "react";

export default function FuelBillPrint({ data = [], filters = {} }) {
  const rows = data || [];

  if (!rows.length) return null;

  const trip = rows[0];
  const fuelRows = trip.fuelRows || [];

  // Totals
  const totalQty = fuelRows.reduce((sum, r) => sum + Number(r.fuelQty || 0), 0);

  const totalAmount = fuelRows.reduce(
    (sum, r) => sum + Number(r.totalAmount || 0),
    0,
  );

  return (
    <div className="text-black text-sm">
      {/* Header */}
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold">Fuel Bill</h2>
        <p className="text-xs">Trip Fuel Consumption Report</p>
      </div>

      {/* Trip Info */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <p>
          <strong>Trip:</strong> {trip.tripTitle}
        </p>
        <p>
          <strong>Trip Code:</strong> {trip.tripCode}
        </p>
        <p>
          <strong>Driver:</strong> {trip.driverName}
        </p>
        <p>
          <strong>Vehicle:</strong> {trip.vehicleNo}
        </p>
        <p>
          <strong>Company:</strong> {trip.companyName}
        </p>
        <p>
          <strong>Customer:</strong> {trip.customerName}
        </p>
      </div>

      {/* Search Date */}
      {filters?.start_date && filters?.end_date && (
        <p className="text-sm">
          <span className="font-medium">Search Date:</span>{" "}
          {new Date(filters.start_date).toLocaleDateString("en-BD")} to{" "}
          {new Date(filters.end_date).toLocaleDateString("en-BD")}
        </p>
      )}

      {/* Table */}
      <table className="border-black w-full border-collapse border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">SL</th>
            <th className="border p-2 text-left">Date</th>
            <th className="border p-2 text-left">Voucher</th>
            <th className="border p-2 text-left">Fuel</th>
            <th className="border p-2 text-right">Qty</th>
            <th className="border p-2 text-right">Unit Price</th>
            <th className="border p-2 text-right">Amount</th>
          </tr>
        </thead>

        <tbody>
          {fuelRows.map((r, i) => (
            <tr key={r.id}>
              <td className="border p-2">{i + 1}</td>
              <td className="border p-2">{r.fuelDate}</td>
              <td className="border p-2">{r.voucherNo}</td>
              <td className="border p-2 capitalize">{r.fuelName}</td>
              <td className="border p-2 text-right">
                {r.fuelQty.toLocaleString()}
              </td>
              <td className="border p-2 text-right">
                {r.unitPrice.toLocaleString()}
              </td>
              <td className="border p-2 text-right">
                {r.totalAmount.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>

        {/* Footer */}
        <tfoot>
          <tr>
            <td colSpan="4" className="border p-2 text-right font-bold">
              Total
            </td>
            <td className="border p-2 text-right font-bold">
              {totalQty.toLocaleString()}
            </td>
            <td className="border p-2"></td>
            <td className="border p-2 text-right font-bold">
              {totalAmount.toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </table>

      {/* Summary Box */}
      <div className="mt-4 text-right">
        <p>
          <strong>Total Fuel Qty:</strong> {trip.totalFuelQty}
        </p>
        <p>
          <strong>Total Fuel Cost:</strong>{" "}
          {trip.totalFuelCost.toLocaleString()}
        </p>
      </div>
    </div>
  );
}
