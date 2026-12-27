import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import ReportCard from "@/pages/reports/ReportCard.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import {
  filtersTitles,
  ReportsCostWisePrintCols,
} from "@/pages/newMaintenanceReports/cols/ReportsSupplierBillPrintCols.js";
import CostWiseFooter from "@/pages/newMaintenanceReports/footer/CostWiseFooter.jsx";

const initialFilters = {
  cost_range: "",
  cost_type: "",
  min_cost: "",
  max_cost: "",
  search: "",
  status: "",
  vehicle_id: "",
  start_date: "",
  end_date: "",
};

const initialReport = {
  summary: { totalBills: 0, totalAmount: 0, approvedAmount: 0 },
  supplierSummary: [],
  headSummary: [],
  data: [],
};

// ── Option lists ──────────────────────────────────────────────
const COST_RANGE_OPTIONS = [
  { value: "low",    label: "Low (0 – 10,000)"      },
  { value: "medium", label: "Medium (10,001 – 50,000)" },
  { value: "high",   label: "High (50,001+)"         },
  { value: "custom", label: "Custom Range"            },
];

const COST_TYPE_OPTIONS = [
  { value: "maintenance", label: "Maintenance" },
  { value: "fuel",        label: "Fuel"        },
  { value: "repair",      label: "Repair"      },
  { value: "other",       label: "Other"       },
];

const STATUS_OPTIONS = [
  { value: "pending",  label: "Pending"  },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function CostWiseFrom({ activeTab }) {
  const { t } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const { tripsData, suppliersData, expensesAllData, vehiclesData, fetchData } =
    useGlobalData();

  const [filters, setFilters]   = useState(initialFilters);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport]     = useState(initialReport);

  const rows    = report?.data    || [];
  const summary = report?.summary || {};

  // ── show custom min/max only when "custom" is selected ───────
  const isCustomRange = filters.cost_range === "custom";

  useEffect(() => {
    if (tripsData.length    === 0) fetchData("trips");
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (suppliersData.length  === 0) fetchData("suppliers");
    if (vehiclesData?.length  === 0) fetchData("vehicles");
  }, []);

  // ── generic change handler ────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      // reset min/max when user leaves "custom"
      ...(name === "cost_range" && value !== "custom"
        ? { min_cost: "", max_cost: "" }
        : {}),
    }));
  };

  // ── build the payload sent to the API ────────────────────────
  const buildApiFilters = () => ({
    startDate:  filters.start_date  || "",
    endDate:    filters.end_date    || "",
    costRange:  filters.cost_range  || "",
    costType:   filters.cost_type   || "",
    minCost:    filters.min_cost    || "",
    maxCost:    filters.max_cost    || "",
    search:     filters.search      || "",
    status:     filters.status      || "",
    vehicleId:  filters.vehicle_id  || "",
  });

  // ── search ────────────────────────────────────────────────────
  const handleSearch = async (e) => {
    if (e) e.preventDefault();

    if (
      filters.start_date &&
      filters.end_date &&
      filters.end_date < filters.start_date
    ) {
      toast.error("End Date must be greater than or equal to Start Date");
      return;
    }

    if (isCustomRange) {
      if (!filters.min_cost || !filters.max_cost) {
        toast.error("Please enter both Min Cost and Max Cost for a custom range");
        return;
      }
      if (Number(filters.max_cost) < Number(filters.min_cost)) {
        toast.error("Max Cost must be greater than or equal to Min Cost");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await TransportReportService.MaintenanceCostWiseReport(
        buildApiFilters(),
      );
      setReport(res);
      setSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // ── reset ─────────────────────────────────────────────────────
  const handleReset = () => {
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <ReportCard title="Cost Wise Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="rounded-md border border-green-500/80 bg-green-950/10 p-4">

            {/* ── Row 1 ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">

              {/* Vehicle */}
              <div>
                <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
                <SelectField
                  id="vehicle_id"
                  name="vehicle_id"
                  options={vehiclesData || []}
                  value={filters.vehicle_id}
                  onChange={handleChange}
                  placeholder="Select Vehicle..."
                />
              </div>

              {/* Cost Type */}
              <div>
                <LabelField htmlFor="cost_type">Cost Type</LabelField>
                <SelectField
                  id="cost_type"
                  name="cost_type"
                  options={COST_TYPE_OPTIONS}
                  value={filters.cost_type}
                  onChange={handleChange}
                  placeholder="Select Type..."
                />
              </div>

              {/* Status */}
              <div>
                <LabelField htmlFor="status">Status</LabelField>
                <SelectField
                  id="status"
                  name="status"
                  options={STATUS_OPTIONS}
                  value={filters.status}
                  onChange={handleChange}
                  placeholder="Select Status..."
                />
              </div>

              {/* Cost Range */}
              <div>
                <LabelField htmlFor="cost_range">Cost Range</LabelField>
                <SelectField
                  id="cost_range"
                  name="cost_range"
                  options={COST_RANGE_OPTIONS}
                  value={filters.cost_range}
                  onChange={handleChange}
                  placeholder="Select Range..."
                />
              </div>

              {/* Search */}
              <div>
                <LabelField htmlFor="search">Search</LabelField>
                <input
                  id="search"
                  name="search"
                  type="text"
                  value={filters.search}
                  onChange={handleChange}
                  placeholder={t("searchKeyword")}
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>
            </div>

            {/* ── Row 2 ── */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">

              {/* Min Cost – only when custom */}
              {isCustomRange && (
                <div>
                  <LabelField htmlFor="min_cost">Min Cost</LabelField>
                  <input
                    id="min_cost"
                    name="min_cost"
                    type="number"
                    min="0"
                    value={filters.min_cost}
                    onChange={handleChange}
                    placeholder="0"
                    className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                  />
                </div>
              )}

              {/* Max Cost – only when custom */}
              {isCustomRange && (
                <div>
                  <LabelField htmlFor="max_cost">Max Cost</LabelField>
                  <input
                    id="max_cost"
                    name="max_cost"
                    type="number"
                    min="0"
                    value={filters.max_cost}
                    onChange={handleChange}
                    placeholder="0"
                    className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                  />
                </div>
              )}

              {/* Date Range – spans 2 cols */}
              <div className={isCustomRange ? "md:col-span-3" : "md:col-span-2"}>
                <LabelField htmlFor="date_range">Start To End Date</LabelField>
                <TailwindDatePicker
                  value={{
                    startDate: filters.start_date || null,
                    endDate:   filters.end_date   || null,
                  }}
                  onChange={(newValue) =>
                    setFilters((prev) => ({
                      ...prev,
                      start_date: newValue?.startDate || "",
                      end_date:   newValue?.endDate   || "",
                    }))
                  }
                  inputClassName="h-10"
                />
              </div>
            </div>

            {/* ── Actions ── */}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

      {rows.length > 0 && (
        <PrintTable
          filters={filters}
          filtersTitles={filtersTitles}
          documentTitle="Cost Wise Report"
          columns={ReportsCostWisePrintCols}
          data={rows}
          tableFooter={<CostWiseFooter summary={summary} />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Checked By", "Approved By"],
          }}
        />
      )}
    </>
  );
}
