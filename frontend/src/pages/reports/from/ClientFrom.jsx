import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import ReportCard from "@/pages/reports/ReportCard.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { TripCustomerBillPrintCols, filtersTitles } from "@/pages/reports/cols/TripCustomerBillPrintCols.js";
import CustomerFooter from "@/pages/reports/footer/CustomerFooter.jsx";

const initialFilters = {
  trip_id: "",
  head_id: "",
  customer_id: "",
  start_date: "",
  end_date: "",
  tripType: "",
};

const initialReport = {
  summary: {
    totalBills: 0,
    totalAmount: 0,
    approvedAmount: 0,
  },
  customerSummary: [],
  headSummary: [],
  data: [],
};

const tripTypeOptions = [
  { label: "Up", value: "up" },
  { label: "Down", value: "down" },
];

const formatMoney = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatTripCode = (row) => {
  if (row?.tripCode) return row.tripCode;

  const id = row?.tripId || row?.trip_id || "";

  if (!id) return "";

  return `TP-${String(id).padStart(4, "0")}`;
};

const formatTripTitle = (row) => {
  const code = formatTripCode(row);
  const title = row?.tripTitle || "-";

  if (!code) return title;

  return `${code} | ${title}`;
};

export default function ClientFrom({ activeTab }) {
  const { tripsData, customerData, incomesAllData, fetchData } =
    useGlobalData();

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
  }, []);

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
      tripIds: filters.trip_id || "",
      customerIds: filters.customer_id || "",
      headIds: filters.head_id || "",
      tripType: filters.tripType || "",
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
        await TransportReportService.TripCustomerBillWiseReport(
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

  const handleReset = () => {
    setFilters(initialFilters);
    setSearched(false);
    setReport(initialReport);
  };

  console.log("rows", rows);

  return (
    <>
      <ReportCard title="Customer Bill Wise Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="rounded-md border border-green-500/80 bg-green-950/10 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              <div>
                <LabelField htmlFor="trip_id">Trip</LabelField>
                <SelectField
                  id="trip_id"
                  name="trip_id"
                  options={tripsData}
                  value={filters.trip_id || ""}
                  onChange={handleChange}
                  placeholder="Select Trip..."
                />
              </div>

              <div>
                <LabelField htmlFor="head_id">Head</LabelField>
                <SelectField
                  id="head_id"
                  name="head_id"
                  options={incomesAllData}
                  value={filters.head_id || ""}
                  onChange={handleChange}
                  placeholder="Select Head..."
                />
              </div>

              <div>
                <LabelField htmlFor="customer_id">Customer</LabelField>
                <SelectField
                  id="customer_id"
                  name="customer_id"
                  options={customerData}
                  value={filters.customer_id || ""}
                  onChange={handleChange}
                  placeholder="Select Customer..."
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
      </ReportCard>

      {rows.length > 0 && (
        <PrintTable
          filters={filters}
          filtersTitles={filtersTitles}
          documentTitle="Customer Bill Wise Report"
          columns={TripCustomerBillPrintCols}
          data={rows}
          tableFooter={<CustomerFooter />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Approved By", "Checked By"],
          }}
        />
      )}
    </>
  );
}
