import { useEffect, useState, useRef } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { FaRegCalendarAlt } from "react-icons/fa";
import { SelectField } from "@/components/ui/FromField.jsx";
import AccountsIncomeExpenseCards from "@/pages/account-dashboard/AccountsIncomeExpenseCards.jsx";
import AccountsCashBankCards from "@/pages/account-dashboard/AccountsCashBankCards.jsx";
import AccountsSummaryCards from "@/pages/account-dashboard/AccountsSummaryCards.jsx";
import AccountsReceivableCards from "@/pages/account-dashboard/AccountsReceivableCards.jsx";
import AccountsCashFlowChart from "@/pages/account-dashboard/AccountsCashFlowChart.jsx";
import AccountsDealerGroupChart from "@/pages/account-dashboard/AccountsDealerGroupChart.jsx";
import AccountsMonthlyChart from "@/pages/account-dashboard/AccountsMonthlyChart.jsx";
import AccountsBankTable from "@/pages/account-dashboard/AccountsBankTable.jsx";
import AccountsTransactionTable from "@/pages/account-dashboard/AccountsTransactionTable.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";

// print section operation
import { useReactToPrint } from "react-to-print";
import { FaCheck } from "react-icons/fa";
import { PrinterIcon } from "@heroicons/react/24/solid";
import AccountsDashboardPrint from "@/pages/account-dashboard/print/AccountsDashboardPrint.jsx";
import { useTranslation } from "react-i18next";

const buildDateRange = (days) => [
  new DateObject().subtract(Number(days) - 1, "days"),
  new DateObject(),
];

export default function AccountsDashboard() {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const rangeOptions = [1, 3, 7, 15, 30].map((days) => ({ label: t(days === 1 ? "today" : "lastDays", { count: days }), value: String(days) }));
  const PRINT_OPTIONS = ["summaryCards", "periodSummary", "incomeExpenseCards", "cashBankCards", "receivableCards", "cashFlowChart", "dealerGroupChart", "monthlyChart", "bankTable", "transactionTable"].map((value) => ({ label: t(`reports.${value}`), value }));
  const [range, setRange] = useState("7");
  const [values, setValues] = useState(() => buildDateRange(7));
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [selectedReports, setSelectedReports] = useState([]);
  const printRef = useRef(null);

  const startDate = values?.[0]?.format("DD-MM-YYYY") ?? "";
  const endDate = values?.[1]?.format("DD-MM-YYYY") ?? "";

  const handleRangeChange = (e) => {
    const days = e.target.value;
    setRange(days);
    setValues(buildDateRange(days));
  };

  // ----------------------------- Reload for data ------------------------
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const res = await TransportReportService.AccountsDashboardReport({
        startDate,
        endDate,
      });

      setReportData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!startDate || !endDate) return;

    fetchDashboardData();
  }, [startDate, endDate]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: t("documentTitle"),
    onBeforePrint: () => new Promise((resolve) => setTimeout(resolve, 500)),
    pageStyle: `
    @page { size: A4 landscape; margin: 10mm; }
    @media print { canvas { max-width: 100% !important; } }
  `,
  });

  const handlePrintClick = () => {
    if (!selectedReports.length) {
      alert(t("selectAtLeastOne"));
      return;
    }
    handlePrint();
  };

  const Option = (props) => {
    const { innerRef, innerProps, isSelected, data } = props;
    return (
      <div
        ref={innerRef}
        {...innerProps}
        className="flex cursor-pointer items-center justify-between px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        <span>{data.label}</span>
        {isSelected && <FaCheck className="text-green-600" />}
      </div>
    );
  };

  // ── safe helpers ─────────────────────────────────────────────────────────────
  const summaryCards = reportData?.cards ?? [];
  const summary = reportData?.summary ?? {};
  const incomeCards = reportData?.incomeExpense?.cards ?? [];
  const cashBankCards = reportData?.cashBank?.cards ?? [];
  const bankWise = reportData?.cashBank?.bankWise ?? [];
  const cashBankFlow = reportData?.cashBank?.cashBankFlow ?? [];
  const receivableCards = reportData?.receivablePayable?.cards ?? [];
  const dealerGroupWise = reportData?.receivablePayable?.dealerGroupWise ?? [];
  const monthlyData = reportData?.charts?.monthlyIncomeExpense ?? [];
  const transactions = reportData?.data?.transactions ?? [];
  // ─────────────────────────────────────────────────────────────────────────────

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    await fetchDashboardData();
  };

  return (
    <div className="space-y-4 sm:px-0">
      {/* ── Header + Filters ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold tracking-tight text-gray-800 dark:text-gray-100 sm:text-2xl">
          💰 {t("title")}
        </h1>
        {loading && <SpinnerSquare />}
        <div className="flex gap-1 md:gap-3">
          <div className="hidden w-full items-center gap-2 sm:flex sm:w-[260px]">
            <SelectField
              name="reports"
              isMultiple
              closeMenuOnSelect={false}
              hideSelectedOptions={false}
              options={PRINT_OPTIONS}
              value={selectedReports}
              onChange={(e) => setSelectedReports(e.target.value)}
              isSearchable={false}
              isClearable={false}
              components={{ Option }}
              placeholder={t("selectReports")}
              className="min-w-[220px]"
            />
            <button
              type="button"
              onClick={handlePrintClick}
              disabled={!selectedReports.length}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-md border border-slate-200/80 bg-slate-50 transition hover:bg-emerald-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-700/70 dark:hover:bg-emerald-500/10"
            >
              <PrinterIcon
                className={`h-6 w-6 ${selectedReports.length ? "cursor-pointer text-green-600" : "cursor-not-allowed text-gray-400"}`}
              />
            </button>
          </div>
          <div className="w-full sm:w-[220px]">
            <DatePicker
              value={values}
              onChange={setValues}
              range
              format="DD-MM-YYYY"
              render={(value, openCalendar) => (
                <div className="relative w-full">
                  <input
                    readOnly
                    value={value}
                    onClick={openCalendar}
                    className="h-full w-full rounded border border-gray-300 px-2 py-[11px] pr-10 text-sm text-gray-700 outline-none hover:border-green-500 focus:border-[1.5px] focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  />
                  <FaRegCalendarAlt
                    onClick={openCalendar}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 dark:text-gray-300"
                  />
                </div>
              )}
            />
          </div>
          <div className="w-full sm:w-[165px]">
            <SelectField
              name="range"
              value={range}
              options={rangeOptions}
              isSearchable={false}
              isClearable={false}
              onChange={handleRangeChange}
            />
          </div>
          <ReloadButton reloading={loading} onClick={handleReload} />
        </div>
        <div className="flex w-full items-center gap-2 sm:hidden sm:w-[260px]">
          <SelectField
            name="reports"
            isMultiple
            closeMenuOnSelect={false}
            hideSelectedOptions={false}
            options={PRINT_OPTIONS}
            value={selectedReports}
            onChange={(e) => setSelectedReports(e.target.value)}
            isSearchable={false}
            isClearable={false}
            components={{ Option }}
            placeholder={t("selectReports")}
            className="w-full sm:min-w-[220px]"
          />
          <button
            type="button"
            onClick={handlePrintClick}
            disabled={!selectedReports.length}
            className="flex h-9 w-9 flex-none items-center justify-center rounded-md border border-slate-200/80 bg-slate-50 transition hover:bg-emerald-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-700/70 dark:hover:bg-emerald-500/10"
          >
            <PrinterIcon
              className={`h-6 w-6 ${selectedReports.length ? "cursor-pointer text-green-600" : "cursor-not-allowed text-gray-400"}`}
            />
          </button>
        </div>
      </div>

      {/* ── Top 8 summary cards ── */}
      <GlobalCards cards={summaryCards} summary={summary} loading={loading} />

      {/* ── Income/Expense + Cash/Bank + Receivable cards ── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <AccountsIncomeExpenseCards cards={incomeCards} loading={loading} />
        <AccountsCashBankCards cards={cashBankCards} loading={loading} />
        <AccountsReceivableCards cards={receivableCards} loading={loading} />
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AccountsCashFlowChart data={cashBankFlow} loading={loading} />
        <AccountsDealerGroupChart data={dealerGroupWise} loading={loading} />
        <AccountsMonthlyChart data={monthlyData} loading={loading} />
      </div>

      {/* ── Bank table + summary stats ── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* summary stat pills */}
        <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
          <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
            📊 {t("periodSummary")}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                label: t("totalDebit"),
                value: summary.totalDebit,
                color: "text-red-600    dark:text-red-400",
              },
              {
                label: t("totalCredit"),
                value: summary.totalCredit,
                color: "text-green-600  dark:text-green-400",
              },
              {
                label: t("transactions"),
                value: summary.totalTransactions,
                color: "text-blue-600   dark:text-blue-400",
              },
              {
                label: t("totalDealers"),
                value: summary.totalDealers,
                color: "text-violet-600 dark:text-violet-400",
              },
              {
                label: t("customers"),
                value: summary.customerCount,
                color: "text-teal-600   dark:text-teal-400",
              },
              {
                label: t("suppliers"),
                value: summary.supplierCount,
                color: "text-orange-600 dark:text-orange-400",
              },
              {
                label: t("bankIn"),
                value: summary.bankIn,
                color: "text-emerald-600 dark:text-emerald-400",
              },
              {
                label: t("bankOut"),
                value: summary.bankOut,
                color: "text-rose-600   dark:text-rose-400",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg bg-gray-50 px-2.5 py-2 dark:bg-gray-800/60"
              >
                <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">
                  {s.label}
                </p>
                <p className={`mt-0.5 text-sm font-bold ${s.color}`}>
                  {typeof s.value === "number" && s.value > 999
                    ? `৳ ${Number(s.value).toLocaleString("en-BD")}`
                    : Number(s.value ?? 0).toLocaleString("en-BD")}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bank table spans 2 cols */}
        <div className="lg:col-span-2">
          <AccountsBankTable data={bankWise} loading={loading} />
        </div>
      </div>

      {/* ── Transactions table ── */}
      <AccountsTransactionTable data={transactions} loading={loading} />

      {/* ── Print Preview ── */}
      <div className="invisible absolute -left-[9999px]">
        <AccountsDashboardPrint
          ref={printRef}
          selectedReports={selectedReports}
          reportData={reportData}
          startDate={startDate}
          endDate={endDate}
        />
      </div>
    </div>
  );
}
