import React from "react";
import { ReportsVehicleBillPrintCols } from "../cols/ReportsVehicleBillPrintCols";

const totalKeys = [
  "operation.income.totalIncome",
  "operation.expense.supplierBillExpense",
  "operation.expense.tripExpense",
  "operation.fuel.totalFuelQty",
  "operation.fuel.totalFuelCost",
  "operation.expense.mainIssueCost",
  "operation.expense.totalExpense",
  "operation.profitLoss",
];
const getValue = (item, key) =>
  key.split(".").reduce((value, part) => value?.[part], item);

export default function VehicleFooter({
  data = [],
  selectedColumns = [],
  summary = {},
}) {
  const visibleColumns = ReportsVehicleBillPrintCols.filter(
    (column) =>
      column.key !== "details" && selectedColumns.includes(column.key),
  );
  const firstTotal = visibleColumns.findIndex((column) =>
    totalKeys.includes(column.key),
  );
  const labelColumns = firstTotal < 0 ? visibleColumns.length : firstTotal;
  return (
    <tr className="border-t bg-gray-50 font-bold">
      {labelColumns > 0 && (
        <td colSpan={labelColumns} className="px-4 py-2">
          Total:
        </td>
      )}
      {visibleColumns.slice(labelColumns).map((column) => {
        const sum = totalKeys.includes(column.key)
          ? data.reduce(
              (total, item) =>
                total + (Number(getValue(item, column.key)) || 0),
              0,
            )
          : null;
        const value =
          column.key === "operation.expense.mainIssueCost"
            ? (summary.totalMainIssueCost ?? sum)
            : sum;
        return (
          <td key={column.key} className="px-4 py-2">
            {value === null ? "" : Number(value).toLocaleString()}
          </td>
        );
      })}
    </tr>
  );
}
