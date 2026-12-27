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
  MaintenanceBillPrintCols,
  filtersTitles,
} from "@/pages/maintenanceReports/cols/TripCustomerBillPrintCols.js";
import MaintenanceFooter from "@/pages/maintenanceReports/footer/MaintenanceFooter.jsx";

// ── Static option lists ───────────────────────────────────────
const REQUEST_STATUS_OPTIONS = [
  { label: "Pending",   value: "pending"   },
  { label: "Approved",  value: "approved"  },
  { label: "Rejected",  value: "rejected"  },
  { label: "Completed", value: "completed" },
];

const PRIORITY_OPTIONS = [
  { label: "Low",    value: "low"    },
  { label: "Medium", value: "medium" },
  { label: "High",   value: "high"   },
  { label: "Urgent", value: "urgent" },
];

const JOB_TYPE_OPTIONS = [
  { label: "Corrective", value: "corrective" },
  { label: "Preventive", value: "preventive" },
  { label: "Inspection", value: "inspection" },
  { label: "Emergency",  value: "emergency"  },
];

const SOURCE_OPTIONS = [
  { label: "Internal", value: "internal" },
  { label: "External", value: "external" },
  { label: "Warranty", value: "warranty" },
];

const DATE_TYPE_OPTIONS = [
  { label: "Created Date",   value: "created_at"   },
  { label: "Approved Date",  value: "approved_at"  },
  { label: "Completed Date", value: "completed_at" },
];

// ── Initial state ─────────────────────────────────────────────
const initialFilters = {
  search: "",
  date_type: "",
  start_date: "",
  end_date: "",
  request_status: "",
  priority: "",
  job_type: "",
  job_id: "",
  maintenance_request_id: "",
  vehicle_id: "",
  workshop_id: "",
  sector_id: "",
  driver_id: "",
  source: "",
  min_cost: "",
  max_cost: "",
};

const initialReport = {
  summary: { totalBills: 0, totalAmount: 0, approvedAmount: 0 },
  customerSummary: [],
  headSummary: [],
  data: [],
};

export default function MaintenanceFrom({ activeTab }) {
  const { t } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const {
    tripsData,
    customerData,
    incomesAllData,
    vehiclesData,
    workshopsData,
    sectorData,
    driversData,
    employeesData,
    fetchData,
  } = useGlobalData();

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState(initialReport);

  const rows = report?.data || [];
  const summary = report?.summary || {};

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (customerData.length === 0) fetchData("customers");
    if (incomesAllData.length === 0) fetchData("incomeNames");
    if (vehiclesData?.length === 0) fetchData("vehicles");
    if (workshopsData?.length === 0) fetchData("workshops");
    if (sectorData?.length === 0) fetchData("sectors");
    if (driversData?.length === 0) fetchData("drivers");
    if (employeesData?.length === 0) fetchData("employees");
  }, []);

  // ── Generic change handler ────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // ── Build API payload ─────────────────────────────────────────
  const buildApiFilters = () => ({
    search: filters.search || "",
    dateType: filters.date_type || "",
    startDate: filters.start_date || "",
    endDate: filters.end_date || "",
    requestStatus: filters.request_status || "",
    priority: filters.priority || "",
    jobType: filters.job_type || "",
    jobId: filters.job_id || "",
    maintenanceRequestId: filters.maintenance_request_id || "",
    vehicleId: filters.vehicle_id || "",
    workshopId: filters.workshop_id || "",
    sectorId: filters.sector_id || "",
    driverId: filters.driver_id || "",
    source: filters.source || "",
    minCost: filters.min_cost || "",
    maxCost: filters.max_cost || "",
  });

  // ── Search ────────────────────────────────────────────────────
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

    if (filters.min_cost && filters.max_cost) {
      if (Number(filters.max_cost) < Number(filters.min_cost)) {
        toast.error("Max Cost must be greater than or equal to Min Cost");
        return;
      }
    }

    setLoading(true);
    try {
      const res =
        await TransportReportService.MaintenanceGeneralReport(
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

  // ── Reset ─────────────────────────────────────────────────────
  const handleReset = () => {
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <ReportCard title="Customer Bill Wise Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="space-y-4 rounded-md border border-green-500/80 bg-green-950/10 p-4">
            {/* ── Row 1: Search + IDs ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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

              {/* Job ID */}
              <div>
                <LabelField htmlFor="job_id">Job ID</LabelField>
                <input
                  id="job_id"
                  name="job_id"
                  type="text"
                  value={filters.job_id}
                  onChange={handleChange}
                  placeholder={t("jobIdPlaceholder")}
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>

              {/* Maintenance Request ID */}
              <div>
                <LabelField htmlFor="maintenance_request_id">
                  Request ID
                </LabelField>
                <input
                  id="maintenance_request_id"
                  name="maintenance_request_id"
                  type="text"
                  value={filters.maintenance_request_id}
                  onChange={handleChange}
                  placeholder={t("requestIdPlaceholder")}
                  className="h-10 w-full rounded-md border border-gray-600 bg-transparent px-3 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>

              {/* Source */}
              <div>
                <LabelField htmlFor="source">Source</LabelField>
                <SelectField
                  id="source"
                  name="source"
                  options={SOURCE_OPTIONS}
                  value={filters.source}
                  onChange={handleChange}
                  placeholder="Select Source..."
                />
              </div>
            </div>

            {/* ── Row 2: Dropdowns ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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

              {/* Driver */}
              <div>
                <LabelField htmlFor="driver_id">Driver</LabelField>
                <SelectField
                  id="driver_id"
                  name="driver_id"
                  options={employeesData || []}
                  value={filters.driver_id}
                  onChange={handleChange}
                  placeholder="Select Driver..."
                />
              </div>

              {/* Workshop */}
              <div>
                <LabelField htmlFor="workshop_id">Workshop</LabelField>
                <SelectField
                  id="workshop_id"
                  name="workshop_id"
                  options={workshopsData || []}
                  value={filters.workshop_id}
                  onChange={handleChange}
                  placeholder="Select Workshop..."
                />
              </div>

              {/* Sector */}
              <div>
                <LabelField htmlFor="sector_id">Sector</LabelField>
                <SelectField
                  id="sector_id"
                  name="sector_id"
                  options={sectorData || []}
                  value={filters.sector_id}
                  onChange={handleChange}
                  placeholder="Select Sector..."
                />
              </div>
            </div>

            {/* ── Row 3: Status / Priority / Job Type / Status ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {/* Request Status */}
              <div>
                <LabelField htmlFor="request_status">Request Status</LabelField>
                <SelectField
                  id="request_status"
                  name="request_status"
                  options={REQUEST_STATUS_OPTIONS}
                  value={filters.request_status}
                  onChange={handleChange}
                  placeholder="Select Status..."
                />
              </div>

              {/* Priority */}
              <div>
                <LabelField htmlFor="priority">Priority</LabelField>
                <SelectField
                  id="priority"
                  name="priority"
                  options={PRIORITY_OPTIONS}
                  value={filters.priority}
                  onChange={handleChange}
                  placeholder="Select Priority..."
                />
              </div>

              {/* Job Type */}
              <div>
                <LabelField htmlFor="job_type">Job Type</LabelField>
                <SelectField
                  id="job_type"
                  name="job_type"
                  options={JOB_TYPE_OPTIONS}
                  value={filters.job_type}
                  onChange={handleChange}
                  placeholder="Select Job Type..."
                />
              </div>

              {/* Min Cost */}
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
            </div>

            {/* ── Row 4: Date + Max Cost ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {/* Date Type */}
              <div>
                <LabelField htmlFor="date_type">Date Type</LabelField>
                <SelectField
                  id="date_type"
                  name="date_type"
                  options={DATE_TYPE_OPTIONS}
                  value={filters.date_type}
                  onChange={handleChange}
                  placeholder="Select Date Type..."
                />
              </div>

              {/* Max Cost */}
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

              {/* Date Range – spans 2 cols */}
              <div className="md:col-span-2">
                <LabelField htmlFor="date_range">Start To End Date</LabelField>
                <TailwindDatePicker
                  value={{
                    startDate: filters.start_date || null,
                    endDate: filters.end_date || null,
                  }}
                  onChange={(newValue) =>
                    setFilters((prev) => ({
                      ...prev,
                      start_date: newValue?.startDate || "",
                      end_date: newValue?.endDate || "",
                    }))
                  }
                  inputClassName="h-10"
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
          documentTitle="Maintenance Bill Wise Report"
          columns={MaintenanceBillPrintCols}
          customTable="MaintenanceBillPrint"
          data={rows}
          tableFooter={<MaintenanceFooter summary={summary} />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Approved By", "Checked By"],
          }}
        />
      )}
    </>
  );
}
