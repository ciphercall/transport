import React from "react";
import { useTranslation } from "react-i18next";

export default function ReportCard({ children, title, actions }) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const titleKeys = {
    "Supplier Bill Wise Report": "supplierBillReport",
    "Own Vehicle Ledger Report": "vehicleLedgerReport",
    "Driver Bill Report": "driverBillReport",
    "Fuel Bill Report": "fuelBillReport",
    "Total Expense Report": "totalExpenseReport",
    "Nagadan Deposit Form": "cashDepositForm",
    "Expense G2 Form": "expenseG2",
    "Cost Wise Report": "costWise",
    "Customer Bill Wise Report": "customerBillReport",
  };
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-slate-800">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3 dark:border-gray-700">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          {i18n.language?.startsWith("bn") && { expenseG2: "খরচ G2 ফর্ম", costWise: "খরচ ভিত্তিক প্রতিবেদন" }[titleKeys[title]]
            ? { expenseG2: "খরচ G2 ফর্ম", costWise: "খরচ ভিত্তিক প্রতিবেদন" }[titleKeys[title]]
            : t(titleKeys[title], { defaultValue: title })}
        </h4>

        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {children}
    </div>
  );
}
