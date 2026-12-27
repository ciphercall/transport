import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Panel from "@/pages/dashboard/panels/Panel.jsx";

const EMPTY_CUSTOMERS = [];
const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

// Helper function
function CustomerRow({ customer, index, t }) {
  const isProfit = (customer.balance ?? 0) >= 0;
  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-800/40">
      <td className="px-3 py-2 text-xs text-gray-400">{index + 1}</td>
      <td className="px-3 py-2">
        <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">
          {customer.customerName}
        </p>
        <p className="text-[10px] text-gray-400">{t("customerId", { id: customer.customerId })}</p>
      </td>
      <td className="px-3 py-2">
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
          {customer.totalTrips}
        </span>
      </td>
      <td className="px-3 py-2 text-xs text-green-600 dark:text-green-400">
        ৳ {fmt(customer.customerBill)}
      </td>
      <td className="px-3 py-2 text-xs text-orange-600 dark:text-orange-400">
        ৳ {fmt(customer.totalExpense)}
      </td>
      <td
        className={`px-3 py-2 text-xs font-bold ${isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}
      >
        {isProfit ? "+" : ""}৳ {fmt(customer.balance)}
      </td>
      <td className="px-3 py-2 text-center">
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            isProfit
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
              : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
          }`}
        >
          {isProfit ? t("profit") : t("loss")}
        </span>
      </td>
    </tr>
  );
}

// Main component
export default function TopCustomersPanel({
  topCustomers = EMPTY_CUSTOMERS,
  loading = false,
  printMode = false,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => {
    setPage(1);
  }, [topCustomers]);
  const totalPages = Math.max(1, Math.ceil(topCustomers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const offset = printMode ? 0 : (currentPage - 1) * pageSize;
  const visibleCustomers = printMode
    ? topCustomers
    : topCustomers.slice(offset, offset + pageSize);
  const buttonClass =
    "rounded-lg border border-emerald-300/70 px-3 py-2 text-xs font-medium text-emerald-800 transition hover:bg-emerald-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-400/20 dark:text-emerald-300";
  const headers = [
    "#",
    t("customer"),
    t("sections.trips"),
    t("bill"),
    t("expense"),
    t("balance"),
    t("result"),
  ];

  return (
    <Panel
      title={t("sections.topCustomers")}
      icon="👥"
      accentBorder="border-indigo-200 dark:border-indigo-600/20"
      headerGradient="from-indigo-50 dark:from-indigo-900/20"
    >
      <div className="mt-1 overflow-x-auto rounded-lg ring-1 ring-gray-100 dark:ring-gray-700">
        <table className="w-full min-w-[580px] border-collapse text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topCustomers.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-sm text-gray-400"
                >
                  {loading ? t("loading") : t("noCustomerData")}
                </td>
              </tr>
            ) : (
              visibleCustomers.map((c, i) => (
                <CustomerRow
                  key={c.customerId}
                  customer={c}
                  index={offset + i}
                  t={t}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
      {!printMode && topCustomers.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-300/40 pt-4 dark:border-emerald-400/15">
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
            <label className="flex items-center gap-2">
              {t("pagination.rowsPerPage")}
              <select
                value={pageSize}
                disabled={loading}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-emerald-300/70 bg-white px-2 py-2 text-gray-700 focus-visible:outline-emerald-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
            <span role="status">
              {t("pagination.showing", {
                start: offset + 1,
                end: Math.min(offset + pageSize, topCustomers.length),
                total: topCustomers.length,
              })}
            </span>
          </div>
          <nav
            aria-label={t("pagination.label")}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              className={buttonClass}
              onClick={() => setPage(1)}
              disabled={loading || currentPage === 1}
              aria-label={t("pagination.first")}
            >
              «
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setPage(currentPage - 1)}
              disabled={loading || currentPage === 1}
            >
              {t("pagination.previous")}
            </button>
            <span className="px-1 text-xs tabular-nums text-gray-700 dark:text-gray-300">
              {t("pagination.page", {
                current: currentPage,
                total: totalPages,
              })}
            </span>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setPage(currentPage + 1)}
              disabled={loading || currentPage === totalPages}
            >
              {t("pagination.next")}
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setPage(totalPages)}
              disabled={loading || currentPage === totalPages}
              aria-label={t("pagination.last")}
            >
              »
            </button>
          </nav>
        </div>
      )}
    </Panel>
  );
}
