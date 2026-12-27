export default function TripExpensesPrintTable({ item, selectedColumns }) {
  return (
    <>
      <tr>
        <td
          colSpan={selectedColumns.length}
          className="border bg-gray-50 px-3 py-2"
        >
          <p className="mb-2 text-sm font-semibold">Expenses Details</p>

          <table className="w-full border border-gray-300 text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">Voucher No</th>
                <th className="border px-2 py-1">Date</th>
                <th className="border px-2 py-1">Trip</th>
                <th className="border px-2 py-1">Driver</th>
                <th className="border px-2 py-1">Vehicle</th>
                <th className="border px-2 py-1">Expense Head</th>
                <th className="border px-2 py-1">Payment</th>
                <th className="border px-2 py-1">Amount</th>
                <th className="border px-2 py-1">Note</th>
                <th className="border px-2 py-1">Status</th>
              </tr>
            </thead>

            <tbody>
              {item.trip_expenses.map((d, i) => (
                <tr key={i}>
                  <td className="border px-2 py-1">{d.voucher_number}</td>
                  <td className="border px-2 py-1">{d.date}</td>
                  <td className="border px-2 py-1">[{d.trip?.trip_code}] {d.trip?.tripTitle}</td>
                  <td className="border px-2 py-1">
                    {d.employee?.employeeName}
                  </td>
                  <td className="border px-2 py-1">{d.vehicle?.tVehicleNo}</td>
                  <td className="border px-2 py-1">
                    {d.accountLedgerName?.name}
                  </td>
                  <td className="border px-2 py-1">{d.payment_method}</td>
                  <td className="border px-2 py-1">{d.amount}</td>
                  <td className="border px-2 py-1">{d.note}</td>
                  <td className="border px-2 py-1">{d.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </td>
      </tr>
    </>
  );
}
