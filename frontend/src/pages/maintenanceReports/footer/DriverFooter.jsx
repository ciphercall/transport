import React from "react";
const getValue = (item, key) => {
  return key.split(".").reduce((acc, k) => acc?.[k], item) || 0;
};

export default function DriverFooter({ data, selectedColumns }) {
  const sumByKey = (key) =>
    data.reduce((sum, item) => {
      return sum + (Number(getValue(item, key)) || 0);
    }, 0);

  const isDetailsActive = selectedColumns.includes("details");

  return (
    <tr className="border-t bg-gray-50 font-bold">
      <td
        colSpan={
          isDetailsActive
            ? selectedColumns.length - 11
            : selectedColumns.length - 10
        }
        className="px-4 py-2"
      >
        Total:
      </td>

      {/* Trips count */}
      <td className="px-4 py-2">
        {data.reduce((sum, d) => sum + (d.tripCount || 0), 0)}
      </td>

      {/* Advance */}
      <td className="px-4 py-2">
        {sumByKey("totalAdvanceAmount").toLocaleString()}
      </td>

      {/* Expense */}
      <td className="px-4 py-2">
        {sumByKey("totalExpenseAmount").toLocaleString()}
      </td>

      {/* Fuel Amount */}
      <td className="px-4 py-2">
        {sumByKey("totalFuelAmount").toLocaleString()}
      </td>

      {/* Fuel Qty */}
      <td className="px-4 py-2">{sumByKey("totalFuelQty").toLocaleString()}</td>

      {/* Settlement Used */}
      <td className="px-4 py-2">
        {sumByKey("totalSettlementUsedAmount").toLocaleString()}
      </td>

      {/* Settlement Return */}
      <td className="px-4 py-2">
        {sumByKey("totalSettlementReturnAmount").toLocaleString()}
      </td>

      {/* Payable */}
      <td className="px-4 py-2">
        {sumByKey("totalSettlementPayableAmount").toLocaleString()}
      </td>

      {/* totalCashReturnReceived */}
      <td className="px-4 py-2">
        {sumByKey("totalCashReturnReceived").toLocaleString()}
      </td>

      {/* totalCashPaidToDriver */}
      <td className="px-4 py-2">
        {sumByKey("totalCashPaidToDriver").toLocaleString()}
      </td>
    </tr>
  );
}
