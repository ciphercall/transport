import React, { useMemo } from "react";

export default function SupplierGrandTotal({ data, type }) {
  // Group amounts by account ledger or purpose
  const totalsByLedger = useMemo(() => {
    return data.reduce((acc, item) => {
      const isCustOrSupp = type === "customer" || type === "supplier";

      // Choose ledgerName and amount based on type
      const ledgerName = isCustOrSupp
        ? item.accountLedgerName?.name || "Others"
        : item.purpose || "Others";

      const amount = parseFloat(
        isCustOrSupp ? item.amount || 0 : item.advance_amount || 0,
      );

      acc[ledgerName] = (acc[ledgerName] || 0) + amount;
      return acc;
    }, {});
  }, [data, type]);

  // Calculate grand total
  const grandTotal = useMemo(() => {
    return Object.values(totalsByLedger).reduce((sum, val) => sum + val, 0);
  }, [totalsByLedger]);

  return (
    <div className="mt-4 grid grid-cols-2 rounded border border-gray-600 p-4">
      <div className="flex items-center">
        <h2 className="mb-2 text-lg font-semibold capitalize">
          {type} Grand Total
        </h2>
      </div>

      <div>
        {Object.entries(totalsByLedger).map(([ledger, total]) => (
          <div
            key={ledger}
            className="flex justify-between text-right text-lg font-medium"
          >
            <p>{ledger} = </p>
            <p>৳ {total}</p>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t-2 text-right text-lg font-medium">
          <p>Grand Total = </p>
          <p>৳ {grandTotal}</p>
        </div>
      </div>
    </div>
  );
}
