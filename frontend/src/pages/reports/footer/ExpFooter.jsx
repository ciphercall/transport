import React from "react";

// ✅ Safe getter (keeps 0)
const getValue = (item, key) => {
  const val = key.split(".").reduce((acc, k) => acc?.[k], item);
  return val ?? 0;
};

export default function ExpFooter({ data = [], selectedColumns = [] }) {

  // ✅ SUM helper (safe number conversion)
  const sum = (key) =>
    data.reduce((total, item) => {
      const value = Number(getValue(item, key));
      return total + (isNaN(value) ? 0 : value);
    }, 0);

  // ✅ totals fields (FULL KEYS ONLY)
  const totalFields = [
    "totalAmount",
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

      {selectedColumns.includes("totalAmount") && (
        <td className="px-2 py-1">৳{sum("totalAmount").toLocaleString()}</td>
      )}
    </tr>
  );
}
