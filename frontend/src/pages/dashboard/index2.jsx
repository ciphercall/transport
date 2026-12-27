import { useCallback, useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { FiTruck, FiCalendar, FiPrinter } from "react-icons/fi";
import { FaCheck } from "react-icons/fa";
import { SelectField } from "@/components/ui/FromField.jsx";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { FaRegCalendarAlt } from "react-icons/fa";
import TransportReportService from "@/services/TransportReportService.js";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import MaintenancePanel from "@/pages/dashboard/panels/MaintenancePanel.jsx";
import FuelsPanel from "@/pages/dashboard/panels/FuelsPanel.jsx";
import InventoryPanel from "@/pages/dashboard/panels/InventoryPanel.jsx";
import TopCustomersPanel from "@/pages/dashboard/panels/TopCustomersPanel.jsx";
import TripsPanel from "@/pages/dashboard/panels/TripsPanel.jsx";
import VehicleTripFinancialCard from "@/pages/dashboard/cards/VehicleTripFinancialCard.jsx";
import InventoryStockCard from "@/pages/dashboard/cards/InventoryStockCard.jsx";
import DashboardPrint from "@/pages/dashboard/DashboardPrint.jsx";
import { PrinterIcon } from "@heroicons/react/24/solid/index.js";
import { useTranslation } from "react-i18next";

const buildDateRange = (days) => [
  new DateObject().subtract(Number(days) - 1, "days"),
  new DateObject(),
];

function DateRangePicker({ values, onChange }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  return (
    <DatePicker
      value={values}
      onChange={onChange}
      range
      format="DD-MM-YYYY"
      render={(value, openCalendar) => (
        <button
          type="button"
          onClick={openCalendar}
          aria-label={t("chooseDateRange")}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-emerald-300/70 bg-white/50 px-3 py-3 text-sm text-gray-700 focus-visible:outline-emerald-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
        >
          <span>{value}</span>
          <FaRegCalendarAlt className="shrink-0 text-emerald-600" />
        </button>
      )}
    />
  );
}

export default function Dashboard() {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  const RANGE_OPTIONS = [1, 3, 7, 15, 30].map((days) => ({
    label: t(days === 1 ? "today" : "lastDays", { count: days }),
    value: String(days),
  }));
  const PRINT_OPTIONS = [
    "trip",
    "maintenance",
    "fuelsSummary",
    "inventoryStock",
    "topCustomers",
    "vehicleTripFinancial",
    "inventoryStockTable",
  ].map((value) => ({ label: t(`reports.${value}`), value }));
  const [range, setRange] = useState("7");
  const [values, setValues] = useState(() => buildDateRange(7));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [loadedPeriod, setLoadedPeriod] = useState(null);
  const requestId = useRef(0);
  const [reportData, setReportData] = useState(null);

  const [selectedReports, setSelectedReports] = useState([]);
  const [printOrientation, setPrintOrientation] = useState("landscape");
  const printRef = useRef(null);

  const startDate = values?.[0]?.format("DD-MM-YYYY") ?? "";
  const endDate = values?.[1]?.format("DD-MM-YYYY") ?? "";

  const handleRangeChange = (e) => {
    const days = e.target.value;
    if (days === "custom") return;
    setRange(days);
    setValues(buildDateRange(days));
  };

  const fetchDashboardData = useCallback(async () => {
    const id = ++requestId.current;
    if (!startDate || !endDate) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const res = await TransportReportService.TransportDashboardReport({
        startDate,
        endDate,
      });
      if (id !== requestId.current) return;
      setReportData(res);
      setLoadedPeriod({ startDate, endDate });
    } catch {
      if (id === requestId.current) setError(true);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchDashboardData();
    return () => {
      requestId.current += 1;
    };
  }, [fetchDashboardData]);

  // react-to-print hook
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: t("documentTitle"),
    // Give Chart.js time to paint before the print snapshot is taken
    onBeforePrint: () => new Promise((resolve) => setTimeout(resolve, 500)),
    pageStyle: `
      @page {
        size: A4 ${printOrientation};
        margin: 10mm;
      }
      @media print {
        canvas { max-width: 100% !important; }
        .dashboard-print, .dashboard-print * {
          color: #000 !important;
          border-color: #000 !important;
        }
        .dashboard-print .bg-gradient-to-br {
          background: #fff !important;
        }
      }
    `,
    printOrientation,
  });

  const handlePrintClick = () => {
    if (selectedReports.length === 0) {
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

  const tripCards = reportData?.trips?.cards ?? [];
  const tripFinancial = reportData?.trips?.financialSummary ?? {};
  const tripChartData = reportData?.trips?.financialSummary?.chart ?? [];
  const topCustomers = reportData?.topCustomers ?? [];
  const maintenanceCards = reportData?.maintenance?.cards ?? [];
  const maintenanceTotals = reportData?.maintenance?.totals ?? {};
  const fuelCards = reportData?.fuels?.cards ?? [];
  const inventoryCards = reportData?.inventoryStock?.cards ?? [];
  const inventoryTable = reportData?.inventoryStock?.table ?? [];
  const vtChart = reportData?.vehicleTripFinancialSummary?.chart ?? [];
  const vtTable = reportData?.vehicleTripFinancialSummary?.table ?? [];

  return (
    <div className="min-w-0 space-y-6 pb-6">
      <header className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-green-100 to-emerald-200 p-5 shadow-sm dark:border-emerald-800 dark:from-emerald-950 dark:via-emerald-900 dark:to-green-900 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-emerald-500"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="rounded-2xl border border-emerald-200 bg-white/70 p-3 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
              <FiTruck size={26} />
            </span>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
                {t("operations")}
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-emerald-950 dark:text-emerald-50 sm:text-3xl">
                {t("title")}
              </h1>
              <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">{t("subtitle")}</p>
            </div>
          </div>
          {loadedPeriod && (
            <span className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white/70 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100">
              <FiCalendar />
              {loadedPeriod.startDate} – {loadedPeriod.endDate}
            </span>
          )}
        </div>
      </header>

      <div className="rounded-2xl border-[1.5px] border-emerald-400/60 bg-gradient-to-br from-emerald-400/10 via-white/50 to-transparent p-4 dark:border dark:border-emerald-400/20 dark:from-emerald-400/5 dark:via-white/[0.02] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
              <FiCalendar className="text-emerald-600" />
              {t("period")}
              {loading && <SpinnerSquare />}
            </p>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {t("periodHint")}
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="w-full sm:w-auto">
              <DateRangePicker
                values={values}
                onChange={(dates) => {
                  setValues(dates);
                  setRange("custom");
                }}
              />
            </div>
            <div className="w-[165px]">
              <SelectField
                name="range"
                value={range}
                options={
                  range === "custom"
                    ? [
                        ...RANGE_OPTIONS,
                        { label: t("customRange"), value: "custom" },
                      ]
                    : RANGE_OPTIONS
                }
                isSearchable={false}
                isClearable={false}
                onChange={handleRangeChange}
              />
            </div>
            <ReloadButton reloading={loading} onClick={fetchDashboardData} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-300/40 pt-4 dark:border-emerald-400/15">
          <span className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
            <FiPrinter />
            {t("printHint")}
          </span>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="w-[145px]">
              <SelectField
                name="printOrientation"
                value={printOrientation}
                options={[
                  { label: t("landscape"), value: "landscape" },
                  { label: t("portrait"), value: "portrait" },
                ]}
                isSearchable={false}
                isClearable={false}
                onChange={(e) => setPrintOrientation(e.target.value)}
              />
            </div>
            <div className="min-w-0 flex-1 sm:w-[320px]">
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
              />
            </div>
            <button
              type="button"
              onClick={handlePrintClick}
              disabled={!selectedReports.length || !reportData || loading}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PrinterIcon className="h-4 w-4" />
              {t("print")}
            </button>
          </div>
        </div>
      </div>
      {!endDate && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-400">
          {t("chooseEndDate")}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300/60 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300"
        >
          {t("loadError")}
          {reportData && ` ${t("showingPrevious")}`}
        </p>
      )}
      {loading && reportData && (
        <p role="status" className="text-xs text-gray-600 dark:text-gray-400">
          {t("updating")}
        </p>
      )}

      <div aria-busy={loading} className="space-y-6">
        <TripsPanel
          tripCards={tripCards}
          tripFinancial={tripFinancial}
          tripChartData={tripChartData}
          loading={loading}
        />
        {reportData && (
          <>
            <div className="grid min-w-0 grid-cols-1 items-stretch gap-6 xl:grid-cols-2">
              <div className="min-w-0 space-y-6">
                <MaintenancePanel
                  maintenanceCards={maintenanceCards}
                  maintenanceTotals={maintenanceTotals}
                  loading={loading}
                />
                <InventoryPanel
                  inventoryCards={inventoryCards}
                  loading={loading}
                />
              </div>
              <FuelsPanel fuelCards={fuelCards} loading={loading} />
            </div>
            <InventoryStockCard
              inventoryTable={inventoryTable}
              loading={loading}
            />
            <VehicleTripFinancialCard vtChart={vtChart} vtTable={vtTable} />
            <TopCustomersPanel topCustomers={topCustomers} loading={loading} />
          </>
        )}
      </div>

      {/* Keep the print target mounted so its ref is available. */}
      <div className="invisible absolute -left-[9999px]">
        <DashboardPrint
          ref={printRef}
          selectedReports={selectedReports}
          reportData={reportData}
          startDate={loadedPeriod?.startDate ?? startDate}
          endDate={loadedPeriod?.endDate ?? endDate}
          vtChart={vtChart}
          vtTable={vtTable}
          inventoryTable={inventoryTable}
        />
      </div>
    </div>
  );
}
