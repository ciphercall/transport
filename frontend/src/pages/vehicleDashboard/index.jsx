import { useEffect, useMemo, useRef, useState } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { FaCheck, FaRegCalendarAlt } from "react-icons/fa";
import { SelectField } from "@/components/ui/FromField.jsx";
import VehicleMaintenanceCards from "@/pages/vehicleDashboard/VehicleMaintenanceCards.jsx";
import VehicleFuelCards from "@/pages/vehicleDashboard/VehicleFuelCards.jsx";
import VehicleInventoryCards from "@/pages/vehicleDashboard/VehicleInventoryCards.jsx";
import VehiclePolarChart from "@/pages/vehicleDashboard/VehiclePolarChart.jsx";
import VehicleStatusPie from "@/pages/vehicleDashboard/VehicleStatusPie.jsx";
import VehicleDataTable from "@/pages/vehicleDashboard/VehicleDataTable.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import VehicleCharts from "@/pages/vehicleDashboard/VehicleCharts.jsx";
import VehicleIdleCards from "@/pages/vehicleDashboard/VehicleIdleCards.jsx";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/solid/index.js";
import VehicleDashboardPrint from "@/pages/vehicleDashboard/DashboardPrint.jsx";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";
import useSectorCodeMap from "@/hooks/useSectorCodeMap.js";

const buildDateRange = (days) => [
  new DateObject().subtract(Number(days) - 1, "days"),
  new DateObject(),
];

export default function VehicleDashboard() {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const rangeOptions = [1, 3, 7, 15, 30].map((days) => ({ label: t(days === 1 ? "today" : "lastDays", { count: days }), value: String(days) }));
  const PRINT_OPTIONS = ["vehicleCard", "maintenanceCard", "fuelCard", "inventoryCard", "vehicleStatusChart", "vehicleFinancialChart", "topLossVehicleChart", "topProfitVehicleChart", "topExpenseVehicleChart"].map((value) => ({ label: t(`reports.${value}`), value }));
  const [range, setRange] = useState("7");
  const [values, setValues] = useState(() => buildDateRange(7));
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const [selectedReports, setSelectedReports] = useState([]);
  const printRef = useRef(null);

  // Inventory rows only carry `sectorName` / `sectorId`; the read-only
  // `sectorCode` (HRM sync) is resolved from the sector master if missing.
  const needsSectorCodeLookup = useMemo(
    () =>
      (reportData?.inventoryStock?.table ?? []).some(
        (row) =>
          (row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode ?? "") ===
            "" && (row?.sectorId ?? row?.sector_id ?? row?.sector?.id) != null,
      ),
    [reportData],
  );
  const { labelFor: sectorLabelFor } = useSectorCodeMap({
    enabled: needsSectorCodeLookup,
  });

  const sectorText = (row) => {
    const id = row?.sectorId ?? row?.sector_id ?? row?.sector?.id;
    const name =
      row?.sectorName ??
      row?.sector_name ??
      (typeof row?.sector === "object" ? row?.sector?.name : row?.sector) ??
      "";
    const rowCode =
      row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode;

    // Rows that already carry the read-only code need no master lookup.
    if (rowCode !== null && rowCode !== undefined && rowCode !== "") {
      // `Name (code)` — sectorCode is read-only (HRM sync).
      return sectorLabel({ name, sectorCode: rowCode }, String(name || "—"));
    }

    return sectorLabelFor(id, String(name || ""));
  };
  
  const startDate = values?.[0]?.format("DD-MM-YYYY") ?? "";
  const endDate = values?.[1]?.format("DD-MM-YYYY") ?? "";

  const handleRangeChange = (e) => {
    const days = e.target.value;
    setRange(days);
    setValues(buildDateRange(days));
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const res = await TransportReportService.VehicleDashboardReport({
        startDate,
        endDate,
      });

      setReportData(res);
      console.log("res", res);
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

  // react-to-print hook
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: t("documentTitle"),
    // Give Chart.js time to paint before the print snapshot is taken
    onBeforePrint: () => new Promise((resolve) => setTimeout(resolve, 500)),
    pageStyle: `
      @page {
        size: A4 landscape;
        margin: 10mm;
      }
      @media print {
        canvas { max-width: 100% !important; }
      }
    `,
  });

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

  const handlePrintClick = () => {
    if (selectedReports.length === 0) {
      alert(t("selectAtLeastOne"));
      return;
    }
    handlePrint();
  };


  // ── safe data helpers ────────────────────────────────────────────────────────
  const summaryCards = reportData?.cards ?? [];
  const summary = reportData?.summary ?? {};
  const maintenanceCards = reportData?.maintenance?.cards ?? [];
  const fuelCards = reportData?.fuels?.cards ?? [];
  const inventoryCards = reportData?.inventoryStock?.cards ?? [];
  const inventoryTable = reportData?.inventoryStock?.table ?? [];
  const topLoss = reportData?.charts?.topLossVehicles ?? [];
  const topExpense = reportData?.charts?.topExpenseVehicles ?? [];
  const statusWise = reportData?.charts?.vehicleStatusWise ?? [];
  // const topMaintenance = reportData?.topMaintenance ?? [];
  const vehicleData = reportData?.data ?? [];
  const idleVehicles = reportData?.idleVehicles ?? [];
  // ────────────────────────────────────────────────────────────────────────────


  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    await fetchDashboardData();
  };

  return (
    <div className="space-y-6">
      {/* ── Filters ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold tracking-tight text-gray-800 dark:text-gray-100 sm:text-2xl">
          {t("title")}
        </h1>
        {loading && <SpinnerSquare />}
        <div className="flex gap-1 md:gap-3">
          <div className="hidden w-full items-center gap-2 sm:flex sm:w-[260px]">
            <SelectField
              name="reports"
              isMultiple={true}
              closeMenuOnSelect={false}
              hideSelectedOptions={false}
              options={PRINT_OPTIONS}
              value={selectedReports} // just pass the array of values ["trip", "maintenance"]
              onChange={
                (e) => setSelectedReports(e.target.value) // e.target.value is already the array of values
              }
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
                className={`h-6 w-6 ${
                  selectedReports.length
                    ? "cursor-pointer text-green-600"
                    : "cursor-not-allowed text-gray-400"
                }`}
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
            isMultiple={true}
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
              className={`h-6 w-6 ${
                selectedReports.length
                  ? "cursor-pointer text-green-600"
                  : "cursor-not-allowed text-gray-400"
              }`}
            />
          </button>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <GlobalCards cards={summaryCards} loading={loading} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Polar Chart */}
        <div className="lg:col-span-1">
          <VehiclePolarChart summary={summary} loading={loading} />
        </div>

        {/* Right Side */}
        <div className="grid grid-cols-1 gap-5 lg:col-span-2 xl:grid-cols-2">
          <VehicleMaintenanceCards cards={maintenanceCards} loading={loading} />
          <VehicleFuelCards cards={fuelCards} loading={loading} />
          <VehicleInventoryCards cards={inventoryCards} loading={loading} />
          <VehicleStatusPie data={statusWise} loading={loading} />
        </div>
      </div>

      {/* top Chart */}
      <VehicleCharts reportData={reportData} loading={loading} />

      {/* ── Status pie + Inventory table ── */}
      <div className="grid grid-cols-1 space-y-5 md:gap-5 md:space-y-0 lg:grid-cols-2">
        {/* TABLE */}
        <div className="col-span-1 flex flex-col rounded-md border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
          <h2 className="mb-3 text-lg font-semibold text-gray-800 dark:text-gray-100">
            {t("inventoryStock")}
          </h2>

          {/* TABLE WRAPPER */}
          <div className="scrollbar-thin flex-1 overflow-x-auto overflow-y-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800">
                <tr>
                  {[
                    t("sector"),
                    t("product"),
                    t("closing"),
                    t("receive"),
                    t("issue"),
                    t("value"),
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {inventoryTable.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-xs text-gray-400"
                    >
                      {t("noData")}
                    </td>
                  </tr>
                ) : (
                  inventoryTable.map((row, i) => (
                    <tr
                      key={i}
                      className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-3 py-2 text-xs text-gray-700 dark:text-gray-300">
                        {sectorText(row)}
                      </td>

                      <td className="px-3 py-2 text-xs font-medium text-gray-800 dark:text-gray-100">
                        {row.productName}
                      </td>

                      <td className="px-3 py-2 text-xs">{row.closing}</td>

                      <td className="px-3 py-2 text-xs text-green-600 dark:text-green-400">
                        {row.receiveQty}
                      </td>

                      <td className="px-3 py-2 text-xs text-orange-600 dark:text-orange-400">
                        {row.issueQty}
                      </td>

                      <td className="px-3 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        ৳ {Number(row.stockValue).toLocaleString("en-BD")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Idle Vehicle */}
        <div className="col-span-1">
          <VehicleIdleCards idleVehicles={idleVehicles} loading={loading} />
        </div>
      </div>

      {/* ── Vehicle Data Table ── */}
      <VehicleDataTable data={vehicleData} loading={loading} />

      {/* Hidden print target — always mounted so ref is valid */}
      {/* Hidden print target — always mounted so ref is valid */}
      {/* Hidden print target */}
      <div className="invisible absolute -left-[9999px]">
        <VehicleDashboardPrint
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
