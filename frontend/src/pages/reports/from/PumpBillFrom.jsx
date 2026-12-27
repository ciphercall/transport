import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
  InputField,
} from "@/components/ui/FromField.jsx";
import ReportCard from "@/pages/reports/ReportCard.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import {
  ReportsPumpBillPrintCols,
  filtersTitles,
} from "@/pages/reports/cols/ReportsPumpBillPrintCols.js";
import FuelFooter from "@/pages/reports/footer/FuelFooter.jsx";
import { useTranslation } from "react-i18next";

// =========================================================================
// Initial State
// =========================================================================
const initialFilters = {
  trip_id: "",
  vehicle_id: [],
  driver_id: "",
  supplier_id: "",
  customer_id: "",
  start_date: "",
  end_date: "",
  fuelType: "all",
  tripType: "",
  stationIds: [],
  vehicleArrangement: "",
  search: "",
};

// =========================================================================
// Initial Report
// =========================================================================
const initialReport = {
  summary: {
    totalTrips: 0,
    totalRows: 0,
    totalInsideFuelQty: 0,
    totalInsideFuelCost: 0,
    totalOutsideFuelQty: 0,
    totalOutsideFuelCost: 0,
    totalFuelQty: 0,
    totalFuelCost: 0,
  },
  sourceSummary: [],
  data: [],
};

const fuelTypeOptions = [
  { label: "All", value: "all" },
  { label: "Inside Fuel", value: "inside_fuel" },
  { label: "Outside Fuel", value: "outside_fuel" },
];

const tripTypeOptions = [
  { label: "Company", value: "company" },
  { label: "Rent", value: "rent" },
  { label: "Up", value: "up" },
  { label: "Down", value: "down" },
];

const vehicleArrangementOptions = [
  { label: "Own Vehicle", value: "ownVehicle" },
  { label: "Outside Vehicle", value: "outsideVehicle" },
];

// =========================================================================
// Format Money
// =========================================================================
const formatMoney = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// =========================================================================
// Format Number
// =========================================================================
const formatNumber = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// =========================================================================
// Normalize Options
// =========================================================================
const normalizeOptions = (items = []) => {
  if (Array.isArray(items)) return items;
  if (Array.isArray(items?.data)) return items.data;
  return [];
};

// =========================================================================
// Make Trip Options
// =========================================================================
const makeTripOptions = (items = []) => {
  return normalizeOptions(items)
    .map((item) => {
      const value = item?.value || item?.id || item?.tripId || "";
      const code = value ? `TP-${String(value).padStart(4, "0")}` : "";
      const title =
        item?.label || item?.tripTitle || item?.title || item?.trip_title || "";

      return {
        value,
        label: [code, title].filter(Boolean).join(" | ") || `Trip-${value}`,
      };
    })
    .filter((item) => item.value);
};

// =========================================================================
// Make Driver Options
// =========================================================================
const makeDriverOptions = (items = []) => {
  return normalizeOptions(items)
    .map((item) => {
      const value =
        item?.value || item?.id || item?.employeeId || item?.employee_id || "";

      const name =
        item?.label ||
        item?.employeeName ||
        item?.employee_name ||
        item?.name ||
        "";

      const code = item?.employeeId || item?.employee_id || "";

      return {
        value,
        label: [name, code ? `emp-${code}` : ""].filter(Boolean).join(" | "),
      };
    })
    .filter((item) => item.value);
};

// =========================================================================
// Make Vehicle Options
// =========================================================================
const makeVehicleOptions = (items = []) => {
  return normalizeOptions(items)
    .map((item) => {
      const value =
        item?.value || item?.id || item?.vehicleId || item?.vehicle_id || "";

      const vehicleNo =
        item?.label ||
        item?.tVehicleNo ||
        item?.vehicleNo ||
        item?.vehicle_no ||
        item?.regNo ||
        item?.reg_no ||
        item?.numberPlate ||
        item?.number_plate ||
        "";

      const regNo = item?.regNo || item?.reg_no || "";
      const plate = item?.numberPlate || item?.number_plate || "";

      return {
        value,
        label: [vehicleNo, regNo, plate].filter(Boolean).join(" | "),
      };
    })
    .filter((item) => item.value);
};

// =========================================================================
// Make Party Options
// =========================================================================
const makePartyOptions = (items = []) => {
  return normalizeOptions(items)
    .map((item) => {
      const value =
        item?.value || item?.id || item?.dealerId || item?.customerId || "";

      const label =
        item?.label ||
        item?.tradeName ||
        item?.customerName ||
        item?.supplierName ||
        item?.name ||
        "";

      return {
        value,
        label: label || `ID-${value}`,
      };
    })
    .filter((item) => item.value);
};

export default function PumpBillFrom({ activeTab }) {
  const { t } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const {
    tripsData = [],
    employeesData = [],
    vehiclesData = [],
    suppliersData = [],
    customerData = [],
    transportSector = [],
    fetchData,
  } = useGlobalData();

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState(initialReport);

  const rows = report?.data || [];
  const summary = report?.summary || {};

  const tripOptions = useMemo(() => makeTripOptions(tripsData), [tripsData]);
  const driverOptions = useMemo(
    () => makeDriverOptions(employeesData),
    [employeesData],
  );
  const vehicleOptions = useMemo(
    () => makeVehicleOptions(vehiclesData),
    [vehiclesData],
  );
  const supplierOptions = useMemo(
    () => makePartyOptions(suppliersData),
    [suppliersData],
  );
  const customerOptions = useMemo(
    () => makePartyOptions(customerData),
    [customerData],
  );

  // =========================================================================
  // Fetch Data for Global Data
  // =========================================================================
  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (suppliersData.length === 0) fetchData("suppliers");
    if (customerData.length === 0) fetchData("customers");
    if (transportSector.length === 0) fetchData("transport-sector");
  }, []);

  // =========================================================================
  // Handle Change
  // =========================================================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================================================================
  // Build API Filters
  // =========================================================================
  const buildApiFilters = () => {
    return {
      startDate: filters.start_date || "",
      endDate: filters.end_date || "",

      tripIds: filters.trip_id || "",
      vehicleIds: filters.vehicle_id || "",
      driverIds: filters.driver_id || "",

      vendorIds: filters.supplier_id || "",
      customerIds: filters.customer_id || "",

      fuelType: filters.fuelType || "all",
      tripType: filters.tripType || "",
      vehicleArrangement: filters.vehicleArrangement || "",
      stationIds: filters.stationIds || "",
      search: filters.search || "",
    };
  };

  // =========================================================================
  // Handle Search
  // =========================================================================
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

    setLoading(true);

    try {
      const res =
        await TransportReportService.TripFuelBillWiseReport(buildApiFilters());

      setReport(res);
      setSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // Handle Reset
  // =========================================================================
  const handleReset = () => {
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  return (
    <>
      <ReportCard title="Fuel Bill Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="mb-5">
          <div className="rounded-md border border-green-500/80 bg-green-950/10 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <div>
                <LabelField htmlFor="trip_id">{t("trip")}</LabelField>
                <SelectField
                  id="trip_id"
                  name="trip_id"
                  options={tripOptions}
                  value={filters.trip_id || ""}
                  onChange={handleChange}
                  placeholder="Select Trip..."
                />
              </div>

              <div>
                <LabelField htmlFor="fuelType">{t("fuelType")}</LabelField>
                <SelectField
                  id="fuelType"
                  name="fuelType"
                  options={fuelTypeOptions.map((o) => ({ ...o, label: t(o.value === "all" ? "all" : o.value === "inside_fuel" ? "insideFuel" : "outsideFuel") }))}
                  value={filters.fuelType || "all"}
                  onChange={handleChange}
                  placeholder="Select Fuel Type..."
                />
              </div>

              <div>
                <LabelField htmlFor="driver_id">{t("driver")}</LabelField>
                <SelectField
                  id="driver_id"
                  name="driver_id"
                  options={driverOptions}
                  value={filters.driver_id || ""}
                  onChange={handleChange}
                  placeholder="Select Driver..."
                  isMultiple
                />
              </div>

              <div>
                <LabelField htmlFor="vehicle_id">{t("vehicle")}</LabelField>
                <SelectField
                  id="vehicle_id"
                  name="vehicle_id"
                  options={vehicleOptions}
                  value={filters.vehicle_id || ""}
                  onChange={handleChange}
                  placeholder="Select Vehicle..."
                  isMultiple
                />
              </div>

              {/* <div>
                <LabelField htmlFor="stationIds">station</LabelField>
                <SelectField
                  id="stationIds"
                  name="stationIds"
                  options={transportSector}
                  value={filters.stationIds || ""}
                  onChange={handleChange}
                  placeholder="Select Station..."
                  isMultiple
                />
              </div> */}

              <div>
                <LabelField htmlFor="supplier_id">{t("supplier")}</LabelField>
                <SelectField
                  id="supplier_id"
                  name="supplier_id"
                  options={supplierOptions}
                  value={filters.supplier_id || ""}
                  onChange={handleChange}
                  placeholder="Select Supplier..."
                />
              </div>

              <div>
                <LabelField htmlFor="customer_id">{t("customer")}</LabelField>
                <SelectField
                  id="customer_id"
                  name="customer_id"
                  options={customerOptions}
                  value={filters.customer_id || ""}
                  onChange={handleChange}
                  placeholder="Select Customer..."
                />
              </div>

              <div>
                <LabelField htmlFor="tripType">{t("tripType")}</LabelField>
                <SelectField
                  id="tripType"
                  name="tripType"
                  options={tripTypeOptions.map((o) => ({ ...o, label: t(o.value) }))}
                  value={filters.tripType || ""}
                  onChange={handleChange}
                  placeholder="Select Trip Type..."
                />
              </div>

              <div>
                <LabelField htmlFor="vehicleArrangement">
                  {t("vehicleArrangement")}
                </LabelField>
                <SelectField
                  id="vehicleArrangement"
                  name="vehicleArrangement"
                  options={vehicleArrangementOptions.map((o) => ({ ...o, label: t(o.value) }))}
                  value={filters.vehicleArrangement || ""}
                  onChange={handleChange}
                  placeholder="Select Arrangement..."
                />
              </div>

              <div>
                <LabelField htmlFor="search">{t("anyKeyword")}</LabelField>
                <InputField
                  id="search"
                  name="search"
                  type="text"
                  value={filters.search || ""}
                  onChange={handleChange}
                  placeholder="Trip, voucher, vehicle, driver"
                />
              </div>

              <div className="md:col-span-2">
                <LabelField htmlFor="date_range">{t("dateRange")}</LabelField>
                <TailwindDatePicker
                  value={{
                    startDate: filters?.start_date || null,
                    endDate: filters?.end_date || null,
                  }}
                  onChange={(newValue) => {
                    setFilters((prev) => ({
                      ...prev,
                      start_date: newValue?.startDate || "",
                      end_date: newValue?.endDate || "",
                    }));
                  }}
                  inputClassName="h-10"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* LEFT - LOADING */}
              <div>
                {loading && (
                  <div className="flex items-center gap-2 text-sm text-pink-500">
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
                    Loading report...
                  </div>
                )}
              </div>

              {/* RIGHT - BUTTONS */}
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

        <div className="print-area">
          <div className="print-title">
            <h2 className="text-lg font-bold">{t("fuelBillReport")}</h2>
            <p className="text-xs">
              {t("date")}: {filters.start_date || t("all")} {t("to")} {filters.end_date || t("all")}
            </p>
          </div>

          {searched && (
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-4">
              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">{t("totalTrips")}</p>
                <p className="text-md font-bold">{summary.totalTrips || 0}</p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">{t("totalRows")}</p>
                <p className="text-md font-bold">{summary.totalRows || 0}</p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Inside Fuel Qty</p>
                <p className="text-md font-bold">
                  {formatNumber(summary.totalInsideFuelQty)}
                </p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Inside Fuel Cost</p>
                <p className="text-md font-bold">
                  {formatMoney(summary.totalInsideFuelCost)}
                </p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Outside Fuel Qty</p>
                <p className="text-md font-bold">
                  {formatNumber(summary.totalOutsideFuelQty)}
                </p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Outside Fuel Cost</p>
                <p className="text-md font-bold">
                  {formatMoney(summary.totalOutsideFuelCost)}
                </p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Total Fuel Qty</p>
                <p className="text-md font-bold">
                  {formatNumber(summary.totalFuelQty)}
                </p>
              </div>

              <div className="rounded-md border border-gray-300 p-3">
                <p className="text-md font-bold">Total Fuel Cost</p>
                <p className="text-md font-bold">
                  {formatMoney(summary.totalFuelCost)}
                </p>
              </div>
            </div>
          )}

          {!searched && (
            <div className="rounded-md px-2 py-6 text-center text-sm">
              {t("selectFilter")}
            </div>
          )}

          {searched && rows.length === 0 && <DataNotFound />}
        </div>
      </ReportCard>

      {rows.length > 0 && (
        <PrintTable
          filters={filters}
          filtersTitles={filtersTitles}
          documentTitle="Fuel Bill Wise Report"
          columns={ReportsPumpBillPrintCols}
          data={rows}
          tableFooter={<FuelFooter />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Approved By", "Checked By"],
          }}
          customTable="fuelDetails"
        />
      )}
    </>
  );
}
