import React, { useMemo } from "react";

export default function GrandTotal({ data = [] }) {
  // Use useMemo to calculate totals only when data changes
  const totals = useMemo(() => {
    return data.reduce(
      (acc, job) => {
        acc.labor += parseFloat(job.labor_cost || 0);
        acc.parts += parseFloat(job.parts_cost || 0);
        acc.other += parseFloat(job.other_cost || 0);
        acc.discount += parseFloat(job.discount || 0);
        acc.tax += parseFloat(job.tax || 0);
        acc.grand += parseFloat(job.grand_total || 0);
        return acc;
      },
      { labor: 0, parts: 0, other: 0, discount: 0, tax: 0, grand: 0 }
    );
  }, [data]);

  return (
    <div className="mt-6 overflow-x-auto border">
      <table className="min-w-full text-sm">
        <tbody>
        {/* Labor Cost */}
        <tr className="bg-gray-100">
          <td className="border border-gray-300 px-4 py-2 font-semibold">Labor Cost</td>
          <td className="border border-gray-300 px-4 py-2 text-right">
            ৳ {totals.labor.toLocaleString()}
          </td>
        </tr>

        {/* Parts Cost */}
        <tr className="bg-gray-50">
          <td className="border border-gray-300 px-4 py-2 font-semibold">Parts Cost</td>
          <td className="border border-gray-300 px-4 py-2 text-right">
            ৳ {totals.parts.toLocaleString()}
          </td>
        </tr>

        {/* Other Cost */}
        <tr className="bg-gray-100">
          <td className="border border-gray-300 px-4 py-2 font-semibold">Other Cost</td>
          <td className="border border-gray-300 px-4 py-2 text-right">
            ৳ {totals.other.toLocaleString()}
          </td>
        </tr>

        {/* Discount */}
        <tr className="bg-gray-50">
          <td className="border border-gray-300 px-4 py-2 font-semibold">Discount</td>
          <td className="border border-gray-300 px-4 py-2 text-right">
            - ৳ {totals.discount.toLocaleString()}
          </td>
        </tr>

        {/* Tax */}
        <tr className="bg-gray-100">
          <td className="border border-gray-300 px-4 py-2 font-semibold">Tax</td>
          <td className="border border-gray-300 px-4 py-2 text-right">
            ৳ {totals.tax.toLocaleString()}
          </td>
        </tr>

        {/* Grand Total */}
        <tr className="bg-gray-200">
          <td className="border border-gray-300 px-4 py-3 text-xl font-semibold text-right">
            Grand Total
          </td>
          <td className="border border-gray-300 px-4 py-3 text-xl font-semibold text-right">
            ৳ {totals.grand.toLocaleString()}
          </td>
        </tr>
        </tbody>
      </table>
    </div>
  );
}
