import { useEffect, useRef, useState } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { FaCheck, FaRegCalendarAlt } from "react-icons/fa";
import { SelectField } from "@/components/ui/FromField.jsx";
import MaintenanceSummaryCards  from "@/pages/maintenance-dashboard/MaintenanceSummaryCards.jsx";
import MaintenanceCostPolar     from "@/pages/maintenance-dashboard/MaintenanceCostPolar.jsx";
import MaintenanceStatusChart   from "@/pages/maintenance-dashboard/MaintenanceStatusChart.jsx";
import MaintenancePriorityChart from "@/pages/maintenance-dashboard/MaintenancePriorityChart.jsx";
import MaintenanceJobTable      from "@/pages/maintenance-dashboard/MaintenanceJobTable.jsx";
import TransportReportService   from "@/services/TransportReportService.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import TopMaintenanceChart from "@/pages/vehicleDashboard/TopMaintenanceChart.jsx";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";
import MaintenanceDashboardPrint from "@/pages/maintenance-dashboard/print/MaintenanceDashboardPrint.jsx";
import { PrinterIcon } from "@heroicons/react/24/solid/index.js";
import { useReactToPrint } from "react-to-print";
import { useTranslation } from "react-i18next";


const buildDateRange = (days) => [
  new DateObject().subtract(Number(days) - 1, "days"),
  new DateObject(),
];

export default function MaintenanceDashboard() {
  const { t } = useTranslation("translation", { keyPrefix: "maintenanceDashboard" });
  const rangeOptions = [1, 3, 7, 15, 30].map((days) => ({ label: t(days === 1 ? "today" : "lastDays", { count: days }), value: String(days) }));
  const PRINT_OPTIONS = ["summaryCards", "detailedSummary", "costPolar", "statusCharts", "priorityChart", "workshopTable", "mechanicTable", "requestVehicleTable", "topMaintenanceChart", "allJobsTable"].map((value) => ({ label: t(`reports.${value}`), value }));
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

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const res = await TransportReportService.MaintenanceDashboardReport({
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


  // ── safe data helpers ─────────────────────────────────────────────────────
  const summaryCards = reportData?.cards ?? [];
  const summary = reportData?.summary ?? {};
  const requestCards = reportData?.requests?.cards ?? [];
  const priorityWise = reportData?.requests?.priorityWise ?? [];
  const requestVehicleWise = reportData?.requests?.vehicleWise ?? [];
  const jobCards = reportData?.maintenance?.cards ?? [];
  const costBreakdown = reportData?.maintenance?.costBreakdown ?? [];
  const jobStatusWise = reportData?.charts?.jobStatusWise ?? [];
  const requestStatusWise = reportData?.charts?.requestStatusWise ?? [];
  const workshopWise = reportData?.charts?.workshopWise ?? [];
  const issueTypeWise = reportData?.charts?.issueTypeWise ?? [];
  const mechanicWise = reportData?.charts?.mechanicWise ?? [];
  const monthWise = reportData?.charts?.monthWise ?? [];
  const vehicleWise = reportData?.vehicleWise ?? [];
  const topMaintenance = reportData?.topMaintenance ?? [];
  const allJobs = reportData?.data ?? [];
  // ─────────────────────────────────────────────────────────────────────────

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    await fetchDashboardData();
  };

  return (
    <div className="space-y-4">
      {/* ── Header + Filters ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold tracking-tight text-gray-800 dark:text-gray-100 sm:text-2xl">
          🔧 {t("title")}
        </h1>
        {loading && <SpinnerSquare />}
        <div className="flex gap-1 md:gap-3">
          {/* Add inside the filters flex div, before the DatePicker */}
          <div className="hidden w-full items-center gap-2 sm:flex sm:w-[260px]">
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
              isSearchable
              isClearable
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

      {/* ① Top 8 Summary Cards */}
      <GlobalCards cards={summaryCards} loading={loading} />

      {/*/!* ② Request cards + Job cards *!/*/}
      {/*<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">*/}
      {/*  <MaintenanceRequestCards cards={requestCards} loading={loading} />*/}
      {/*  <MaintenanceJobCards cards={jobCards} loading={loading} />*/}
      {/*</div>*/}

      {/* ③ Cost Polar | Status Doughnuts | Priority Bar */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MaintenanceCostPolar
          breakdown={costBreakdown}
          summary={summary}
          loading={loading}
        />

        <div className="col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2 grid-rows-1 md:grid-rows-2">
          <MaintenanceStatusChart
            jobStatus={jobStatusWise}
            reqStatus={requestStatusWise}
            loading={loading}
          />
          <MaintenancePriorityChart data={priorityWise} loading={loading} />
          <MiniTable
            title={`🏭 ${t("workshop")}`}
            data={workshopWise}
            cols={[t("workshop"), t("jobs"), t("cost")]}
            row={(r) => [
              r.workshop,
              r.jobs,
              Number(r.cost).toLocaleString("en-BD"),
            ]}
          />
          <MiniTable
            title={`👨‍🔧 ${t("mechanic")}`}
            data={mechanicWise}
            cols={[t("mechanic"), t("jobs"), t("cost")]}
            row={(r) => [
              r.mechanic?.replace(/\s*\(.*?\)/, ""),
              r.jobs,
              Number(r.cost).toLocaleString("en-BD"),
            ]}
          />
        </div>
      </div>

      {/* ④ Workshop | Issue Type | Mechanic | Month-wise mini tables */}
      {/*<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">*/}
      {/*  <MiniTable*/}
      {/*    title={`🏭 ${t("workshop")}`}*/}
      {/*    data={workshopWise}*/}
      {/*    cols={[t("workshop"), t("jobs"), t("cost")]}*/}
      {/*    row={(r) => [*/}
      {/*      r.workshop,*/}
      {/*      r.jobs,*/}
      {/*      Number(r.cost).toLocaleString("en-BD"),*/}
      {/*    ]}*/}
      {/*  />*/}
      {/*  <MiniTable*/}
      {/*    title="⚙️ Issue Type"*/}
      {/*    data={issueTypeWise}*/}
      {/*    cols={["Issue", "Jobs", "Cost (৳)"]}*/}
      {/*    row={(r) => [*/}
      {/*      r.issueType,*/}
      {/*      r.jobs,*/}
      {/*      Number(r.cost).toLocaleString("en-BD"),*/}
      {/*    ]}*/}
      {/*  />*/}
      {/*  <MiniTable*/}
      {/*    title={`👨‍🔧 ${t("mechanic")}`}*/}
      {/*    data={mechanicWise}*/}
      {/*    cols={[t("mechanic"), t("jobs"), t("cost")]}*/}
      {/*    row={(r) => [*/}
      {/*      r.mechanic?.replace(/\s*\(.*?\)/, ""),*/}
      {/*      r.jobs,*/}
      {/*      Number(r.cost).toLocaleString("en-BD"),*/}
      {/*    ]}*/}
      {/*  />*/}
      {/*  <MiniTable*/}
      {/*    title="📅 Month-wise"*/}
      {/*    data={monthWise}*/}
      {/*    cols={["Month", "Jobs", "Cost (৳)"]}*/}
      {/*    row={(r) => [r.month, r.jobs, Number(r.cost).toLocaleString("en-BD")]}*/}
      {/*  />*/}
      {/*</div>*/}

      {/* ⑤ Detailed summary pills + Request by vehicle */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
          <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
            📊 {t("detailedSummary")}
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              {
                label: t("totalRequests"),
                value: summary.totalRequests,
                color: "text-blue-600    dark:text-blue-400",
              },
              {
                label: t("totalJobs"),
                value: summary.totalJobs,
                color: "text-violet-600  dark:text-violet-400",
              },
              {
                label: t("workshops"),
                value: summary.totalWorkshops,
                color: "text-teal-600    dark:text-teal-400",
              },
              {
                label: t("issueTypes"),
                value: summary.totalIssueTypes,
                color: "text-amber-600   dark:text-amber-400",
              },
              {
                label: t("mechanics"),
                value: summary.totalMechanics,
                color: "text-indigo-600  dark:text-indigo-400",
              },
              {
                label: t("laborCost"),
                value: summary.totalLaborCost,
                color: "text-orange-600  dark:text-orange-400",
              },
              {
                label: t("partsCost"),
                value: summary.totalPartsCost,
                color: "text-emerald-600 dark:text-emerald-400",
              },
              {
                label: t("otherCost"),
                value: summary.totalOtherCost,
                color: "text-cyan-600    dark:text-cyan-400",
              },
              {
                label: t("discount"),
                value: summary.totalDiscount,
                color: "text-green-600   dark:text-green-400",
              },
              {
                label: t("tax"),
                value: summary.totalTax,
                color: "text-red-600     dark:text-red-400",
              },
              {
                label: t("totalCost"),
                value: summary.totalMaintenanceCost,
                color: "text-rose-600    dark:text-rose-400",
              },
              {
                label: t("avgJobCost"),
                value: summary.averageJobCost,
                color: "text-sky-600     dark:text-sky-400",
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
                  {Number(s.value ?? 0).toLocaleString("en-BD")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
          <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
            🚛 {t("requestByVehicle")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[360px] border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  {["#", t("vehicle"), t("requests"), t("estimatedCost")].map((h) => (
                    <th
                      key={h}
                      className="pb-2 text-left font-semibold text-gray-500 dark:text-gray-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requestVehicleWise.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      {t("noData")}
                    </td>
                  </tr>
                ) : (
                  requestVehicleWise.map((v, i) => (
                    <tr
                      key={v.vehicleId}
                      className="border-b border-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40"
                    >
                      <td className="py-2 pr-2 text-gray-400">{i + 1}</td>
                      <td className="py-2 pr-2 font-medium text-gray-800 dark:text-gray-100">
                        {v.vehicleNo}
                      </td>
                      <td className="py-2 pr-2 text-center font-semibold text-violet-600 dark:text-violet-400">
                        {v.requests}
                      </td>
                      <td className="py-2 font-semibold text-blue-600 dark:text-blue-400">
                        ৳ {Number(v.estimatedCost).toLocaleString("en-BD")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <TopMaintenanceChart data={topMaintenance} loading={loading} />
      </div>

      {/*/!* ⑥ Vehicle-wise table *!/*/}
      {/*<MaintenanceVehicleTable data={vehicleWise} loading={loading} />*/}

      {/* ⑦ All Jobs table */}
      <MaintenanceJobTable data={allJobs} loading={loading} />

      {/* Hidden print target */}
      <div className="invisible absolute -left-[9999px]">
        <MaintenanceDashboardPrint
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

/* ── Reusable mini table ── */
function MiniTable({ title, data = [], cols = [], row }) {
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
      <table className="w-full border-collapse text-xs">
        <thead>
        <tr className="border-b border-gray-100 dark:border-gray-700">
          {cols.map((c) => (
            <th key={c} className="pb-1.5 text-left font-semibold text-gray-500 dark:text-gray-400">{c}</th>
          ))}
        </tr>
        </thead>
        <tbody>
        {data.length === 0 ? (
          <tr><td colSpan={cols.length} className="py-4 text-center text-gray-400">No data</td></tr>
        ) : data.map((r, i) => {
          const cells = row(r);
          return (
            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40">
              {cells.map((c, j) => (
                <td key={j}
                    className={`py-1.5 pr-2 ${
                      j === 0 ? "max-w-[120px] truncate text-gray-700 dark:text-gray-300" :
                        j === 1 ? "text-center font-semibold text-violet-600 dark:text-violet-400" :
                          "font-semibold text-blue-600 dark:text-blue-400"
                    }`}
                    title={j === 0 ? String(c) : undefined}
                >{c}</td>
              ))}
            </tr>
          );
        })}
        </tbody>
      </table>
    </div>
  );
}
