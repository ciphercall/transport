import React, { useMemo } from "react";

export default function GrandTotal({ data = [] }) {
  // Calculate grand total
  const grandTotal = useMemo(() => {
    return data.reduce((sum, item) => {
      return sum + Number(item.income_amount || 0);
    }, 0);
  }, [data]);

  return (
    <div className="mt-6 overflow-x-auto border">
      <table className="min-w-full">
        <tbody>
        <tr className="bg-gray-100">
          <td
            colSpan={5}
            className="border border-gray-300 text-xl px-4 py-3 text-right font-semibold text-gray-700"
          >
            Grand Total
          </td>

          <td className="border border-gray-300 px-4 py-3">
            <div className="space-y-2 rounded-md bg-white p-3 text-sm shadow-sm">
              <p className="flex justify-between">
                <span className="text-gray-800">Total Income Amount</span>
                <span className="font-semibold text-gray-900">
                    ৳ {grandTotal.toLocaleString()}
                  </span>
              </p>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
    </div>
  );
}
