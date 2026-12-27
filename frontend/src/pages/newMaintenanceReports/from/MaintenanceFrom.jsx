import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import ReportCard from "@/pages/reports/ReportCard.jsx";
import NewMaintenanceService from "@/services/new-maintenance-service.js";
import { getErrorMessage } from "@/lib/errorEnvelope";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import VehicleIssueSummaryReport from "../VehicleIssueSummaryReport.jsx";

const initialFilters = {
  vehicle_id: "",
  vehicle_no: "",
  startDate: "",
  endDate: "",
};
const initialReport = null;

export default function MaintenanceFrom({ activeTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const searchedQuery = useRef(null);
  const { t } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const { vehiclesData, fetchData } = useGlobalData();
  const vehicleOptions = (vehiclesData || []).map((vehicle) => {
    const vehicleNo = vehicle.label?.split(" | ").pop()?.trim() || "";
    return { value: vehicleNo, label: vehicleNo, vehicleId: vehicle.value };
  });

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState(initialReport);
  if (
    filters.vehicle_no &&
    !vehicleOptions.some((option) => option.value === filters.vehicle_no)
  ) {
    vehicleOptions.push({
      value: filters.vehicle_no,
      label: filters.vehicle_no,
      vehicleId: filters.vehicle_id,
    });
  }

  useEffect(() => {
    fetchData("vehicles");
  }, [fetchData]);

  // ── Generic change handler ────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "startDate" || name === "endDate") {
      setFilters((prev) => ({ ...prev, [name]: value }));
      return;
    }
    if (name === "vehicle_no") {
      const vehicle = vehicleOptions.find((item) => item.value === value);
      setFilters((prev) => ({
        ...prev,
        vehicle_id: vehicle?.vehicleId ?? "",
        vehicle_no: value || "",
      }));
      return;
    }
    const vehicle = vehicleOptions.find(
      (item) => String(item.vehicleId) === String(value),
    );
    setFilters((prev) => ({
      ...prev,
      vehicle_id: value,
      vehicle_no: vehicle?.value || "",
    }));
  };

  // ── Build API payload ─────────────────────────────────────────
  const buildApiFilters = (values) => ({
    vehicleId: values.vehicle_id || "",
    vehicleNo: values.vehicle_no.trim(),
    startDate: values.startDate,
    endDate: values.endDate,
  });

  // ── Search ────────────────────────────────────────────────────
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (loading) return;
    await loadReport(filters);
  };
  const loadReport = async (values) => {
    if (
      values.startDate &&
      values.endDate &&
      values.startDate > values.endDate
    ) {
      toast.error(
        t("invalidDateRange", {
          defaultValue: "End Date must be on or after Start Date.",
        }),
      );
      return;
    }

    setLoading(true);
    try {
      const res = await new NewMaintenanceService().getAll(
        buildApiFilters(values),
      );
      const summary = res?.vehicle ? res : res?.data;
      setReport(summary?.vehicle ? summary : initialReport);
      setSearched(true);
    } catch (error) {
      setReport(initialReport);
      setSearched(false);
      toast.error(
        getErrorMessage(error, "Failed to load vehicle issue summary."),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(query);
    if (
      params.get("autoSearch") !== "1" ||
      !params.get("vehicleId") ||
      searchedQuery.current === query
    )
      return;
    searchedQuery.current = query;
    const values = {
      vehicle_id: params.get("vehicleId"),
      vehicle_no: params.get("vehicleNo") || "",
      startDate: params.get("startDate") || "",
      endDate: params.get("endDate") || "",
    };
    setFilters(values);
    loadReport(values);
  }, [query]);

  // ── Reset ─────────────────────────────────────────────────────
  const handleReset = () => {
    searchedQuery.current = null;
    setSearchParams({}, { replace: true });
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <ReportCard
        title="Vehicle Maintenance Issue Summary"
        activeTab={activeTab}
      >
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="space-y-4 rounded-md border border-green-500/80 bg-green-950/10 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <LabelField htmlFor="vehicle_no">Vehicle No</LabelField>
                <SelectField
                  id="vehicle_no"
                  name="vehicle_no"
                  options={vehicleOptions}
                  value={filters.vehicle_no}
                  onChange={handleChange}
                  placeholder="Select Vehicle No..."
                />
              </div>
              <div>
                <LabelField htmlFor="vehicle_id">Vehicle ID</LabelField>
                <input
                  id="vehicle_id"
                  name="vehicle_id"
                  type="number"
                  min="1"
                  value={filters.vehicle_id}
                  onChange={handleChange}
                  placeholder="Enter Vehicle ID..."
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>
              <div>
                <LabelField htmlFor="maintenance_start_date">
                  {t("startDate", { defaultValue: "Start Date" })}
                </LabelField>
                <input
                  id="maintenance_start_date"
                  name="startDate"
                  type="date"
                  value={filters.startDate}
                  max={filters.endDate || undefined}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-green-500 dark:text-white dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <LabelField htmlFor="maintenance_end_date">
                  {t("endDate", { defaultValue: "End Date" })}
                </LabelField>
                <input
                  id="maintenance_end_date"
                  name="endDate"
                  type="date"
                  value={filters.endDate}
                  min={filters.startDate || undefined}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-green-500 dark:text-white dark:[color-scheme:dark]"
                />
              </div>
            </div>

            {/* ── Actions ── */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {loading && (
                  <div className="flex items-center gap-2 text-sm text-pink-500">
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
                    {t("loadingReport")}
                  </div>
                )}
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="w-full rounded-md bg-pink-700 px-5 py-2 text-sm font-semibold text-white hover:bg-pink-800 sm:w-auto"
                >
                  {t("reset")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-green-600 px-8 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {loading ? t("loading") : t("search")}
                </button>
              </div>
            </div>
          </div>
        </form>
      </ReportCard>

      {searched && !loading && !report && (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No vehicle issue summary found.
        </p>
      )}

      {report && !loading && <VehicleIssueSummaryReport report={report} />}
    </>
  );
}
