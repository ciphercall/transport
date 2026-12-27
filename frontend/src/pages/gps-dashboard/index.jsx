import useGpsTranslation from "@/pages/gps-dashboard/useGpsTranslation";
// GpsDashboard.jsx  — main page, composes all sub-components
import { useCallback, useEffect, useRef, useState } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { FaRegCalendarAlt } from "react-icons/fa";

import { SelectField } from "@/components/ui/FromField.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import TransportReportService from "@/services/TransportReportService.js";

import GpsCoverageBanner from "./components/GpsCoverageBanner.jsx";
import FleetOverviewCards from "./components/FleetOverviewCards.jsx";
import GpsMetricCards from "./components/GpsMetricCards.jsx";
import GpsStatusDonut from "./components/GpsStatusDonut.jsx";
import DeviceStatusBars from "./components/DeviceStatusBars.jsx";
import TopVehiclePanels from "./components/TopVehiclePanels.jsx";
import AlertsSection from "./components/AlertsSection.jsx";
import VehicleTable from "./components/VehicleTable.jsx";
import { FiActivity, FiArrowDownRight, FiMapPin } from "react-icons/fi";
import FinderTracking from "./components/FinderTracking.jsx";
import fleetLocationIllustration from "@/assets/images/gps/latest-locations.png";

// ── helpers ────────────────────────────────────────────────────────────────

const RANGE_OPTIONS = [
  { label: "Today", value: "1" },
  { label: "Last 3 Days", value: "3" },
  { label: "Last 7 Days", value: "7" },
  { label: "Last 15 Days", value: "15" },
  { label: "Last 30 Days", value: "30" },
];

function buildDateRange(days) {
  return [
    new DateObject().subtract(Number(days) - 1, "days"),
    new DateObject(),
  ];
}

function SectionLabel({ children, description, id }) {
  return (
    <div id={id} className="mb-4 flex scroll-mt-28 items-center gap-3">
      <span
        className="h-6 w-1 rounded-full bg-emerald-500"
        aria-hidden="true"
      />
      <div>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          {children}
        </h2>
        {description && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// ── GPS status colors (injected into data shapes that may lack them) ────────

const GPS_STATUS_COLORS = {
  moving: "#10b981",
  idle: "#f59e0b",
  stopped: "#64748b",
  offline: "#ef4444",
  no_gps: "#cbd5e1",
};

const DEVICE_STATUS_COLORS = {
  installed: "#10b981",
  notInstalled: "#cbd5e1",
  online: "#059669",
  offline: "#ef4444",
};

function withColors(items, colorMap) {
  return (items ?? []).map((i) => ({
    ...i,
    color: colorMap[i.key] ?? "#64748b",
  }));
}

// ── main component ─────────────────────────────────────────────────────────

export default function GpsDashboard() {
  const t = useGpsTranslation();
  const [range, setRange] = useState("7");
  const [values, setValues] = useState(() => buildDateRange(7));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loadedPeriod, setLoadedPeriod] = useState("");
  const requestId = useRef(0);
  const [reportData, setReportData] = useState(null);
  const [finderVehicles, setFinderVehicles] = useState([]);
  const [finderLocations, setFinderLocations] = useState([]);

  const startDate = values?.[0]?.format("DD-MM-YYYY") ?? "";
  const endDate = values?.[1]?.format("DD-MM-YYYY") ?? "";

  const fetchData = useCallback(async () => {
    const id = ++requestId.current;
    if (!startDate || !endDate) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await TransportReportService.GpsDashboardReport({
        startDate,
        endDate,
      });
      if (id !== requestId.current) return;
      setReportData(res);
      setLoadedPeriod(`${startDate} – ${endDate}`);
    } catch {
      if (id === requestId.current)
        setError("Unable to load the report. Please refresh to try again.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
    return () => {
      requestId.current += 1;
    };
  }, [fetchData, refresh]);

  const handleRangeChange = (e) => {
    const days = e.target.value;
    if (days === "custom") return;
    setRange(days);
    setValues(buildDateRange(days));
  };

  // ── safe selectors ────────────────────────────────────────────────────────
  const summaryCards = reportData?.cards ?? [];
  const summary = reportData?.summary ?? {};
  const gpsMetricCards = reportData?.gps?.cards ?? [];
  const statusWise = withColors(reportData?.gps?.statusWise, GPS_STATUS_COLORS);
  const deviceStatusWise = withColors(
    reportData?.gps?.deviceStatusWise,
    DEVICE_STATUS_COLORS,
  );
  const vehicleGpsStatus = withColors(
    reportData?.charts?.vehicleGpsStatusWise,
    GPS_STATUS_COLORS,
  );
  const topSpeedVehicles = reportData?.charts?.topSpeedVehicles ?? [];
  const topDistVehicles = reportData?.charts?.topDistanceVehicles ?? [];
  const lowSignalVehicles = reportData?.charts?.lowSignalVehicles ?? [];
  const alerts = reportData?.alerts ?? {};
  const vehicles = reportData?.data?.vehicles ?? [];
  const totalVehicles = summary?.totalVehicles ?? 0;
  const noGpsVehicles = summary?.noGpsVehicles ?? 0;
  const gpsCoverage = summary?.gpsCoveragePercent ?? 0;
  const gpsOverviewCards = finderVehicles.length ? [
    { key: "totalVehicles", label: "Total vehicles", value: vehicles.length },
    { key: "gpsInstalledVehicles", label: "GPS vehicles", value: finderVehicles.length },
    { key: "onlineVehicles", label: "GPS online", value: finderLocations.length },
    { key: "movingVehicles", label: "Moving vehicles", value: finderLocations.filter((point) => point.moving === true).length },
    { key: "stoppedVehicles", label: "Stopped vehicles", value: finderLocations.filter((point) => point.moving === false).length },
    { key: "noGpsVehicles", label: "GPS unavailable", value: Math.max(0, vehicles.length - finderLocations.length) },
  ] : summaryCards;
  const finderNamedLocations = finderLocations.map((point) => ({
    ...point,
    vehicleNo: finderVehicles.find((vehicle) => String(vehicle.vehicleId) === String(point.vehicleId))?.vehicleNo ?? point.vehicleId,
  }));
  const liveMoving = finderNamedLocations.filter((point) => point.moving === true).length;
  const liveStopped = finderNamedLocations.filter((point) => point.moving === false).length;
  const liveStatusWise = [
    { key: "moving", label: "Moving", value: liveMoving, color: "#10b981" },
    { key: "stopped", label: "Stopped", value: liveStopped, color: "#64748b" },
    { key: "offline", label: "Unavailable", value: Math.max(0, finderVehicles.length - finderNamedLocations.length), color: "#ef4444" },
  ];
  const liveTopSpeed = [...finderNamedLocations].filter((point) => Number.isFinite(Number(point.speed))).sort((a, b) => Number(b.speed) - Number(a.speed)).slice(0, 5);
  const liveMetricCards = finderNamedLocations.length ? [
    { key: "averageSpeed", label: "Average Speed", value: (finderNamedLocations.reduce((sum, point) => sum + Number(point.speed || 0), 0) / finderNamedLocations.length).toFixed(1) },
    { key: "maxSpeed", label: "Max Speed", value: Math.max(...finderNamedLocations.map((point) => Number(point.speed || 0))) },
    { key: "gpsCoveragePercent", label: "GPS Coverage Percent", value: Math.round((finderNamedLocations.length / Math.max(1, finderVehicles.length)) * 100) },
  ] : gpsMetricCards;

  return (
    <div className="min-w-0 space-y-6 pb-6">
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-green-700 p-5 text-white shadow-sm sm:p-7">
        <img
          src={fleetLocationIllustration}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-0 hidden w-72 select-none object-contain opacity-[0.12] sm:block lg:right-40 lg:w-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="rounded-2xl border border-white/20 bg-white/10 p-3">
              <FiMapPin size={26} />
            </span>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200">{t("Fleet operations")}</p>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{t("GPS Dashboard")}</h1>
              <p className="mt-2 text-sm text-emerald-100">{t("Fleet health, vehicle locations and the journeys behind the numbers.")}</p>
            </div>
          </div>
          <a
            href="#gps-tracking"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >{t("Open tracking")}<FiArrowDownRight />
          </a>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-[1.5px] dark:border border-emerald-400/70 bg-gradient-to-br from-emerald-400/10 via-white/50 to-emerald-100/10 dark:to-transparent p-4 shadow-sm dark:border-emerald-400/15 dark:from-emerald-400/5 dark:via-white/[0.02]">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <FiActivity className="text-emerald-600" />{t("Report period")}{" "}
            {loading && <SpinnerSquare />}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("Applies to summary, alerts, analytics and vehicle list.")}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="w-full min-w-0 sm:w-[235px]">
            <DatePicker
              value={values}
              onChange={(dates) => {
                setValues(dates);
                setRange("custom");
              }}
              range
              format="DD-MM-YYYY"
              render={(value, openCalendar) => (
                <button
                  type="button"
                  onClick={openCalendar}
                  aria-label={t("Choose report date range")}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 text-xs text-gray-700 hover:border-emerald-500 focus-visible:outline-emerald-600 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
                >
                  <span>{value || "Choose date range"}</span>
                  <FaRegCalendarAlt className="shrink-0 text-emerald-600" />
                </button>
              )}
            />
          </div>
          <div className="w-[140px]">
            <SelectField
              name="range"
              value={range}
              options={
                range === "custom"
                  ? [
                      ...RANGE_OPTIONS.map((option) => ({ ...option, label: t(option.label) })),
                      { label: "Custom range", value: "custom" },
                    ]
                  : RANGE_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))
              }
              isSearchable={false}
              isClearable={false}
              onChange={handleRangeChange}
            />
          </div>
          <ReloadButton
            reloading={loading}
            onClick={() => setRefresh((value) => value + 1)}
          />
        </div>
      </div>
      {!endDate && (
        <p role="status" className="text-sm text-amber-700 dark:text-amber-400">{t("Select an end date to apply your report period.")}</p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {t(error)}
          {reportData && ` ${t("Showing the last loaded report: {{period}}.", { period: loadedPeriod })}`}
        </p>
      )}
      {loading && reportData && (
        <p role="status" className="text-xs text-gray-500">
          {t("Updating report. Displayed data: {{period}}.", { period: loadedPeriod })}
        </p>
      )}

      <section aria-label={t("Fleet overview")} aria-busy={loading}>
        <SectionLabel
          description={
            loadedPeriod
              ? t("Report snapshot · {{period}}", { period: loadedPeriod })
              : "Vehicle availability and GPS connectivity at a glance."
          }
        >{t("Fleet overview")}</SectionLabel>
        <FleetOverviewCards
          cards={gpsOverviewCards}
          loading={loading && !reportData}
        />
        {reportData && (
          <div className="mt-3">
            <GpsCoverageBanner
              gpsCoveragePercent={gpsCoverage}
              noGpsVehicles={noGpsVehicles}
              totalVehicles={totalVehicles}
            />
          </div>
        )}
      </section>

      <section aria-label={t("Vehicle tracking")}>
        <SectionLabel
          id="gps-tracking"
          description={t("Latest positions and route history · uses its own vehicle and date selection.")}
        >{t("Vehicle tracking")}</SectionLabel>
        <FinderTracking onVehiclesChange={setFinderVehicles} onLocationsChange={setFinderLocations} />
      </section>

      {reportData || finderLocations.length ? (
        <>
          <section aria-label={t("GPS performance")}>
            <SectionLabel description={t("Live speed, connectivity and vehicle status from GPS locations.")}>{t("GPS performance")}</SectionLabel>
            <div className="space-y-4">
              <GpsMetricCards cards={liveMetricCards} />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <GpsStatusDonut
                  statusWise={finderLocations.length ? liveStatusWise : (vehicleGpsStatus.length ? vehicleGpsStatus : statusWise)}
                />
                <DeviceStatusBars
                  deviceStatusWise={finderLocations.length ? [{ key: "online", label: "Online", value: finderLocations.length, color: "#059669" }, { key: "offline", label: "Offline", value: Math.max(0, finderVehicles.length - finderLocations.length), color: "#ef4444" }] : deviceStatusWise}
                  statusWise={finderLocations.length ? liveStatusWise : statusWise}
                  totalVehicles={finderVehicles.length || totalVehicles}
                />
              </div>
              <TopVehiclePanels
                topSpeedVehicles={finderLocations.length ? liveTopSpeed : topSpeedVehicles}
                topDistanceVehicles={topDistVehicles}
                lowSignalVehicles={lowSignalVehicles}
              />
            </div>
          </section>
        </>
      ) : (
        !loading && (
          <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">{t("Report data is unavailable. Choose a complete date range and refresh.")}</div>
        )
      )}
    </div>
  );
}
