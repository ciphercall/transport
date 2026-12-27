import React from "react";

export default function SettlementDetails({ item , selectedColumns}) {
  const suspense = item?.suspense || [];
  const fuel = item?.fuel_details || [];
  const expense = item?.expense || [];

  const sum = (arr, key) => arr.reduce((t, i) => t + (Number(i[key]) || 0), 0);

  const totals = {
    suspense: sum(suspense, "advance_amount"),
    expense: sum(expense, "amount"),
    fuel: sum(fuel, "total_amount"),
  };

  const grandTotal = totals.suspense + totals.expense + totals.fuel;


  return (
    <tr>
      <td></td>

      <td colSpan={selectedColumns?.length - 1} className="px-2 py-2">
        <div className="space-y-4">
          {/* 🔹 1st Row: Suspense + Fuel */}
          <div className="grid gap-4 grid-cols-2">
            {/* ✅ Suspense Table */}
            <div>
              <p className="mb-2 text-sm font-semibold text-gray-950">
                Suspense
              </p>
              <div className="overflow-auto rounded border">
                <table className="w-full text-xs">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1">Voucher</th>
                      <th className="border px-2 py-1">Date</th>
                      <th className="border px-2 py-1">Amount</th>
                      <th className="border px-2 py-1">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suspense.map((row) => (
                      <tr key={row.id}>
                        <td className="border px-2 py-1">
                          {row.voucher_number}
                        </td>
                        <td className="border px-2 py-1">{row.issue_date}</td>
                        <td className="border px-2 py-1 text-right">
                          {Number(row.advance_amount).toLocaleString()}
                        </td>
                        <td className="border px-2 py-1">{row.purpose}</td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot className="bg-gray-50 font-semibold">
                    <tr>
                      <td colSpan={2} className="border px-2 py-1 text-right">
                        Total
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {sum(suspense, "advance_amount").toLocaleString()}
                      </td>
                      <td className="border"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* ✅ Fuel Table */}
            <div>
              <p className="mb-2 text-sm font-semibold text-gray-950">Fuel</p>
              <div className="overflow-auto rounded border">
                <table className="w-full text-xs">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1">Payment Source</th>
                      <th className="border px-2 py-1">Voucher</th>
                      <th className="border px-2 py-1">Date</th>
                      <th className="border px-2 py-1">Qty</th>
                      <th className="border px-2 py-1">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fuel.map((row) => (
                      <tr key={row.id}>
                        <td className="border px-2 py-1 capitalize">{row.payment_source}</td>
                        <td className="border px-2 py-1">{row.voucher_no}</td>
                        <td className="border px-2 py-1">{row.fuel_date}</td>
                        <td className="border px-2 py-1 text-right">
                          {Number(row.fuel_qty).toLocaleString()}
                        </td>
                        <td className="border px-2 py-1 text-right">
                          {Number(row.total_amount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot className="bg-gray-50 font-semibold">
                    <tr>
                      <td colSpan={3} className="border px-2 py-1 text-right">
                        Total
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {sum(fuel, "fuel_qty").toLocaleString()}
                      </td>
                      <td className="border px-2 py-1 text-right">
                        {sum(fuel, "total_amount").toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* 🔹 2nd Row: Expense Full Width */}
          <div>
            <p className="mb-2 text-sm font-semibold text-gray-950">Expense</p>
            <div className="overflow-auto rounded border">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1">Date</th>
                    <th className="border px-2 py-1">Voucher</th>
                    <th className="border px-2 py-1">Payment Method</th>
                    <th className="border px-2 py-1">Expense Head</th>
                    <th className="border px-2 py-1">Amount</th>
                    <th className="border px-2 py-1">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {expense.map((row) => (
                    <tr key={row.id}>
                      <td className="border px-2 py-1">{row.date}</td>
                      <td className="border px-2 py-1">{row.voucher_number}</td>
                      <td className="border px-2 py-1">{row.payment_method}</td>
                      <td className="border px-2 py-1">{row.expense_head_name}</td>
                      <td className="border px-2 py-1 text-right">
                        {Number(row.amount).toLocaleString()}
                      </td>
                      <td className="border px-2 py-1">{row.note ?? ""}</td>
                    </tr>
                  ))}
                </tbody>

                <tfoot className="bg-gray-50 font-semibold">
                  <tr>
                    <td colSpan={4} className="border px-2 py-1 text-right">
                      Total
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {sum(expense, "amount").toLocaleString()}
                    </td>
                    <td className="border"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* ✅ Grand Total */}
          <div className="mt-3 text-right text-sm font-bold">
            Grand Total: {grandTotal.toLocaleString()}
          </div>
        </div>
      </td>
    </tr>
  );
}
