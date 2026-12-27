import React from "react";

// ✅ Safe getter (keeps 0)
const getValue = (item, key) => {
  const val = key.split(".").reduce((acc, k) => acc?.[k], item);
  return val ?? 0;
};

export default function MaintenanceFooter({ data = [], selectedColumns = [] }) {
  // ✅ SUM helper (safe number conversion)
  const sum = (key) =>
    data.reduce((total, item) => {
      const value = Number(getValue(item, key));
      return total + (isNaN(value) ? 0 : value);
    }, 0);

  // ✅ totals fields (FULL KEYS ONLY)
  const totalFields = [
    "labor_cost",
    "parts_cost",
    "other_cost",
    "discount",
    "tax",
    "grand_total",
  ];

  // ✅ detect visible totals based on selected columns
  const visibleTotals = totalFields.filter((key) =>
    selectedColumns.includes(key),
  );

  const isDetailsActive = selectedColumns.includes("details");

  // ✅ FIXED colspan logic
  const totalColSpan = Math.max(
    1,
    selectedColumns.length - visibleTotals.length - (isDetailsActive ? 1 : 0),
  );

  return (
    <tr className="border-t bg-gray-50 font-bold">
      <td colSpan={totalColSpan} className="px-4 py-2">
        Total:
      </td>

      {/* ✅ IMPORTANT: match FULL KEYS */}

      {selectedColumns.includes("labor_cost") && (
        <td className="px-2 py-1">
          {sum("tlabor_cost").toLocaleString()}
        </td>
      )}

      {selectedColumns.includes("totals.kmpl") && (
        <td className="px-2 py-1"></td>
      )}

      {selectedColumns.includes("parts_cost") && (
        <td className="px-2 py-1">
          {sum("parts_cost").toLocaleString()}
        </td>
      )}

      {selectedColumns.includes("other_cost") && (
        <td className="px-2 py-1">
          {sum("other_cost").toLocaleString()}
        </td>
      )}

      {selectedColumns.includes("discount") && (
        <td className="px-2 py-1">
          {sum("discount").toLocaleString()}
        </td>
      )}

      {selectedColumns.includes("tax") && (
        <td className="px-2 py-1">
          {sum("tax").toLocaleString()}
        </td>
      )}

      {selectedColumns.includes("grand_total") && (
        <td className="px-2 py-1">
          {sum("grand_total").toLocaleString()}
        </td>
      )}
    </tr>
  );
}
