import React from "react";

export default function DriverBillPrint({ data = [] }) {
  const rows = data || [];

  if (!rows.length) return null;

  // Summary হিসাব
  const totalExpense = rows
    .filter((r) => r.sourceType === "trip_expense")
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const totalAdvance = rows
    .filter((r) => r.sourceType === "suspense_issue")
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const balance = totalAdvance - totalExpense;

  return (
    <div className="text-black text-sm">
      {/* Header */}
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold">Driver Statement</h2>
        <p className="text-xs">Driver Expense & Advance Report</p>
      </div>

      {/* Driver Info (from first row) */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <p>
          <strong>Driver:</strong> {rows[0].driverName}
        </p>
        <p>
          <strong>Company:</strong> {rows[0].companyName}
        </p>
        <p>
          <strong>Vehicle:</strong> {rows[0].vehicleNo}
        </p>
        <p>
          <strong>Customer:</strong> {rows[0].customerName}
        </p>
      </div>

      {/* Table */}
      <table className="border-black w-full border-collapse border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">SL</th>
            <th className="border p-2 text-left">Date</th>
            <th className="border p-2 text-left">Trip</th>
            <th className="border p-2 text-left">Type</th>
            <th className="border p-2 text-left">Head</th>
            <th className="border p-2 text-left">Voucher</th>
            <th className="border p-2 text-right">Advance</th>
            <th className="border p-2 text-right">Expense</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((r, i) => {
            const isExpense = r.sourceType === "trip_expense";

            return (
              <tr key={i}>
                <td className="border p-2">{i + 1}</td>
                <td className="border p-2">{r.billDate}</td>
                <td className="border p-2">{r.tripTitle}</td>
                <td className="border p-2">{r.sourceLabel}</td>
                <td className="border p-2">{r.headName}</td>
                <td className="border p-2">{r.voucherNo}</td>

                {/* Advance */}
                <td className="border p-2 text-right">
                  {!isExpense ? r.amount.toLocaleString() : "-"}
                </td>

                {/* Expense */}
                <td className="border p-2 text-right">
                  {isExpense ? r.amount.toLocaleString() : "-"}
                </td>
              </tr>
            );
          })}
        </tbody>

        {/* Footer */}
        <tfoot>
          <tr>
            <td colSpan="6" className="border p-2 text-right font-bold">
              Total
            </td>
            <td className="border p-2 text-right font-bold">
              {totalAdvance.toLocaleString()}
            </td>
            <td className="border p-2 text-right font-bold">
              {totalExpense.toLocaleString()}
            </td>
          </tr>

          <tr>
            <td colSpan="7" className="border p-2 text-right font-bold">
              Balance (Advance - Expense)
            </td>
            <td className="border p-2 text-right font-bold">
              {balance.toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
