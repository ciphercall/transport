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
  ReportsVehicleBillPrintCols,
  filtersTitles,
} from "@/pages/newMaintenanceReports/cols/ReportsVehicleBillPrintCols.js";
import VehicleFooter from "@/pages/newMaintenanceReports/footer/VehicleFooter.jsx";

const initialFilters = {
  vehicle_id: "",
  start_date: "",
  end_date: "",
  ownership: "",
  fuelType: "",
  tripType: "",
  vehicleArrangement: "",
  search: "",
};

const initialReport = {
  summary: {
    totalVehicles: 0,
    totalTrips: 0,
    totalIncome: 0,
    totalExpense: 0,
    totalProfitLoss: 0,
    totalInsideFuelQty: 0,
    totalInsideFuelCost: 0,
    totalOutsideFuelQty: 0,
    totalOutsideFuelCost: 0,
    totalFuelQty: 0,
    totalFuelCost: 0,
  },
  data: [],
};

const ownershipOptions = [
  { label: "Owned", value: "owned" },
  { label: "Leased", value: "leased" },
  { label: "Rented", value: "rented" },
  { label: "Contract", value: "contract" },
];

const fuelTypeOptions = [
  { label: "Diesel", value: "diesel" },
  { label: "Petrol", value: "petrol" },
  { label: "CNG", value: "cng" },
  { label: "Electric", value: "electric" },
  { label: "LPG", value: "lpg" },
  { label: "BioDiesel", value: "biodiesel" },
  { label: "Hybrid", value: "hybrid" },
  { label: "Other", value: "other" },
];

const tripTypeOptions = [
  { label: "Company", value: "company" },
  { label: "Up", value: "up" },
  { label: "Down", value: "down" },
  { label: "Rent", value: "rent" },
];

const vehicleArrangementOptions = [
  { label: "Own Vehicle", value: "ownVehicle" },
  { label: "Outside Vehicle", value: "outsideVehicle" },
];

const formatMoney = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatNumber = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatTripCode = (trip) => {
  const id = trip?.id || trip?.tripId || "";

  if (!id) return "-";

  return `TP-${String(id).padStart(4, "0")}`;
};

const formatTripTitle = (trip) => {
  const code = formatTripCode(trip);
  const title = trip?.tripTitle || "-";

  return `${code} | ${title}`;
};

export default function OwnVehicleLedgerFrom({ activeTab }) {
  const { vehiclesData = [], fetchData } = useGlobalData();

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState(initialReport);

  const rows = report?.data || [];
  const summary = report?.summary || {};

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  const vehicleOptions = useMemo(() => {
    return (vehiclesData || [])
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
          item?.registrationNo ||
          "";

        const regNo = item?.regNo || item?.reg_no || "";
        const plate = item?.numberPlate || item?.number_plate || "";
        const model =
          item?.vehicleModelName || item?.modelName || item?.model || "";
        const size = item?.vehicleSize || item?.size || "";

        let label = vehicleNo;

        if (!item?.label) {
          label = [vehicleNo, regNo, plate, model, size]
            .filter(Boolean)
            .join(" | ");
        }

        return {
          value,
          label: label || `Vehicle-${value}`,
        };
      })
      .filter((item) => item.value);
  }, [vehiclesData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const buildApiFilters = () => {
    return {
      startDate: filters.start_date || "",
      endDate: filters.end_date || "",
      vehicleIds: filters.vehicle_id || "",
      ownership: filters.ownership || "",
      fuelType: filters.fuelType || "",
      tripType: filters.tripType || "",
      vehicleArrangement: filters.vehicleArrangement || "",
      search: filters.search || "",
    };
  };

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
        await TransportReportService.MaintenanceVehicleWiseReport(buildApiFilters());

      setReport(res);
      setSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  console.log("report", rows);
  return (
    <>
      <ReportCard title="Own Vehicle Ledger Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="rounded-md border border-green-500/80 bg-green-950/10 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <div>
                <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
                <SelectField
                  id="vehicle_id"
                  name="vehicle_id"
                  options={vehicleOptions}
                  value={filters.vehicle_id || ""}
                  onChange={handleChange}
                  placeholder="Select Vehicle..."
                />
              </div>

              <div>
                <LabelField htmlFor="ownership">Ownership</LabelField>
                <SelectField
                  id="ownership"
                  name="ownership"
                  options={ownershipOptions}
                  value={filters.ownership || ""}
                  onChange={handleChange}
                  placeholder="Select Ownership..."
                />
              </div>

              <div>
                <LabelField htmlFor="fuelType">Fuel Type</LabelField>
                <SelectField
                  id="fuelType"
                  name="fuelType"
                  options={fuelTypeOptions}
                  value={filters.fuelType || ""}
                  onChange={handleChange}
                  placeholder="Select Fuel Type..."
                />
              </div>

              <div>
                <LabelField htmlFor="tripType">Trip Type</LabelField>
                <SelectField
                  id="tripType"
                  name="tripType"
                  options={tripTypeOptions}
                  value={filters.tripType || ""}
                  onChange={handleChange}
                  placeholder="Select Trip Type..."
                />
              </div>

              <div>
                <LabelField htmlFor="vehicleArrangement">
                  Vehicle Arrangement
                </LabelField>
                <SelectField
                  id="vehicleArrangement"
                  name="vehicleArrangement"
                  options={vehicleArrangementOptions}
                  value={filters.vehicleArrangement || ""}
                  onChange={handleChange}
                  placeholder="Select Arrangement..."
                />
              </div>

              <div>
                <LabelField htmlFor="search">Any Keyword</LabelField>
                <InputField
                  id="search"
                  name="search"
                  type="text"
                  value={filters.search || ""}
                  onChange={handleChange}
                  placeholder="Vehicle No, Reg No, Plate, Engine, Chassis"
                />
              </div>

              <div className="md:col-span-2">
                <LabelField htmlFor="date_range">Start To End Date</LabelField>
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
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-green-600 px-8 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {loading ? "Loading..." : "Search"}
                </button>
              </div>
            </div>
          </div>
        </form>

        <div className="">
          {!searched && (
            <div className="rounded-md px-2 py-6 text-center text-sm">
              Please select filter and click Search.
            </div>
          )}

          {searched && rows.length === 0 && <DataNotFound />}
        </div>
      </ReportCard>

      {rows.length > 0 && (
        <PrintTable
          filters={filters}
          filtersTitles={filtersTitles}
          documentTitle="Vehicle Wise Maintenance Report"
          columns={ReportsVehicleBillPrintCols}
          data={rows}
          tableFooter={<VehicleFooter />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Approved By", "Checked By"],
          }}
          customTable="vehicleWiseMaintenanceReport"
        />
      )}
    </>
  );
}
