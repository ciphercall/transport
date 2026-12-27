export default function DetailsPrintTable({ item, selectedColumns }) {
  return (
    <>
      <tr>
        <td
          colSpan={selectedColumns.length}
          className="border bg-gray-50 px-3 py-2"
        >
          <p className="mb-2 text-sm font-semibold">Parts Details</p>

          <table className="w-full border border-gray-300 text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">Part Name</th>
                <th className="border px-2 py-1">Part Type</th>
                <th className="border px-2 py-1">Unit</th>
                <th className="border px-2 py-1">Qty</th>
                <th className="border px-2 py-1">Unit Price</th>
                <th className="border px-2 py-1">Total</th>
                <th className="border px-2 py-1">Batch</th>
                <th className="border px-2 py-1">Source</th>
                <th className="border px-2 py-1">Warranty</th>
                <th className="border px-2 py-1">Remarks</th>
              </tr>
            </thead>

            <tbody>
              {item.details.map((d, i) => (
                <tr key={i}>
                  <td className="border px-2 py-1">{d.part_name}</td>
                  <td className="border px-2 py-1">{d.part_type}</td>
                  <td className="border px-2 py-1">{d.unit}</td>
                  <td className="border px-2 py-1">{d.quantity}</td>
                  <td className="border px-2 py-1">{d.unit_price}</td>
                  <td className="border px-2 py-1">{d.total_price}</td>
                  <td className="border px-2 py-1">{d.batch_no}</td>
                  <td className="border px-2 py-1">{d.source}</td>
                  <td className="border px-2 py-1">
                    {d.is_warranty ? "Yes" : "No"}
                  </td>
                  <td className="border px-2 py-1">{d.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </td>
      </tr>
    </>
  );
}
