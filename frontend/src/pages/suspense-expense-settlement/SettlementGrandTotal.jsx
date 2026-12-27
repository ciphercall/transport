import React from "react";

export default function SettlementGrandTotal({ data }) {
  if (!data || data.length === 0) return null;

  // ✅ Helper to safely convert numbers
  const toNumber = (val) => Number(val || 0);

  // ✅ Calculate totals from ALL rows
  const totals = data.reduce(
    (acc, item) => {
      acc.advance += toNumber(item.advance_amount);
      acc.expense += toNumber(item.expense_total);
      acc.fuel += toNumber(item.fuel_total);
      acc.used += toNumber(item.used_total);
      acc.return += toNumber(item.return_amount);
      acc.payable += toNumber(item.payable_amount);
      return acc;
    },
    {
      advance: 0,
      expense: 0,
      fuel: 0,
      used: 0,
      return: 0,
      payable: 0,
    }
  );

  const rows = [
    { label: "Advance", value: totals.advance },
    { label: "Expense", value: totals.expense },
    { label: "Fuel", value: totals.fuel },
    { label: "Used", value: totals.used },
    { label: "Return", value: totals.return },
    { label: "Payable", value: totals.payable },
  ];

  return (
    <div className="mt-6 grid grid-cols-2">
      <div></div>
      <div className="border rounded-lg p-4 shadow-sm">
        <h3 className="mb-3 text-sm sm:text-base font-semibold">
          Grand Total (All Settlements)
        </h3>

        <div className="space-y-2 text-sm">
          {rows.map((item, index) => (
            <div
              key={index}
              className="flex justify-between border-b pb-1 last:border-none"
            >
              <span className="text-gray-600 dark:text-gray-300">
                {item.label}
              </span>
              <span className="font-medium text-right">
                {item.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}