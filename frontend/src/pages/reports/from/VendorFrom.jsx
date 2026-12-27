import React, { useEffect, useMemo, useState } from "react";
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
import { ReportsSupplierBillPrintCols, filtersTitles } from "@/pages/reports/cols/ReportsSupplierBillPrintCols.js";
import CustomerFooter from "@/pages/reports/footer/CustomerFooter.jsx";

// =========================================================================
// Initial Filters
// =========================================================================
const initialFilters = {
  trip_id: "",
  head_id: "",
  supplier_id: "",
  start_date: "",
  end_date: "",
  tripType: "",
};

// =========================================================================
// Initial Report
// =========================================================================
const initialReport = {
  summary: {
    totalBills: 0,
    totalAmount: 0,
    approvedAmount: 0,
  },
  supplierSummary: [],
  headSummary: [],
  data: [],
};

export default function VendorFrom({ activeTab }) {
  const { tripsData, suppliersData, expensesAllData, fetchData } =
    useGlobalData();

  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState(initialReport);

  const rows = report?.data || [];
  const summary = report?.summary || {};

  // =========================================================================
  // Fetch Data for global data
  // =========================================================================
  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (suppliersData.length === 0) fetchData("suppliers");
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
      supplierIds: filters.supplier_id || "",
      headIds: filters.head_id || "",
      tripType: filters.tripType || "",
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
        await TransportReportService.TripSupplierBillWiseReport(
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
      <ReportCard title="Supplier Bill Wise Report" activeTab={activeTab}>
        <form onSubmit={handleSearch} className="no-print mb-5">
          <div className="rounded-md border border-green-500/80 bg-green-950/10 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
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
                  options={expensesAllData}
                  value={filters.head_id || ""}
                  onChange={handleChange}
                  placeholder="Select Head..."
                />
              </div>

              <div>
                <LabelField htmlFor="supplier_id">Supplier</LabelField>
                <SelectField
                  id="supplier_id"
                  name="supplier_id"
                  options={suppliersData}
                  value={filters.supplier_id || ""}
                  onChange={handleChange}
                  placeholder="Select Supplier..."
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
          documentTitle="Vendor Bill Wise Report"
          columns={ReportsSupplierBillPrintCols}
          data={rows}
          tableFooter={<CustomerFooter />}
          footer={{
            className: "grid-cols-3",
            title: ["Prepared By", "Checked By", "Approved By",],
          }}
        />
      )}
    </>
  );
}
