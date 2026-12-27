import React from "react";

const getValue = (item, key) => {
  return key.split(".").reduce((acc, k) => acc?.[k], item) || 0;
};

export default function VehicleFooter({ data, selectedColumns }) {
  const sumByKey = (key) =>
    data.reduce((sum, item) => {
      const value = Number(getValue(item, key)) || 0;
      return sum + value;
    }, 0);

  const isDetailsActive = selectedColumns.includes("details");

  return (
    <tr className="border-t bg-gray-50 font-bold">
      <td
        colSpan={
          isDetailsActive
            ? selectedColumns.length - 7
            : selectedColumns.length - 7
        }
        className="px-4 py-2"
      >
        Total:
      </td>

      {/* Parts Cost */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_parts_cost").toLocaleString()}
      </td>

      {/* Labor Cost */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_labor_cost").toLocaleString()}
      </td>

      {/* Other Cost */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_other_cost").toLocaleString()}
      </td>

      {/* Discount */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_discount").toLocaleString()}
      </td>

      {/* Tax */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_tax").toLocaleString()}
      </td>

      {/* Grand Total */}
      <td className="px-4 py-2 text-right">
        {sumByKey("total_grand_amount").toLocaleString()}
      </td>
    </tr>
  );
}
