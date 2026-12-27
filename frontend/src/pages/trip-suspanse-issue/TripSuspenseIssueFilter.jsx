import React, { useEffect } from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function TripSuspenseIssueFilter({
  filters,
  setFilters,
  onSearch,
  onReset,
  tripList,
  vehicleList,
  handlePrint,
  print,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const { tripsData, vehiclesData, bankListsData, employeesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (bankListsData.length === 0) fetchData("bankLists");
    if (employeesData.length === 0) fetchData("employees");
  }, [
    bankListsData.length,
    employeesData.length,
    fetchData,
    tripsData.length,
    vehiclesData.length,
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <SearchCard
      handleSearch={onSearch}
      handleReset={onReset}
      link="/create-ts-issue"
      addBtn="true"
      printBtn="true"
      handlePrint={handlePrint}
      print={print}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Trip Dropdown */}
        <div>
          <LabelField htmlFor="trip_id">
            {t("tripSuspenseIssues.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={filters.trip_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Vehicle Dropdown */}
        <div>
          <LabelField htmlFor="vehicle_id">
            {t("tripSuspenseIssues.vehicle")}
          </LabelField>
          <SelectField
            id="vehicle_id"
            name="vehicle_id"
            options={vehiclesData}
            value={filters.vehicle_id || ""}
            onChange={handleChange}
            isMultiple={true}
          />
        </div>

        {/* paymentHead Dropdown*/}
        <div>
          <LabelField htmlFor="paymentHead_id">
            {t("tripSuspenseIssues.payment_head")}
          </LabelField>
          <SelectField
            id="paymentHead_id"
            name="paymentHead_id"
            options={bankListsData}
            value={filters.paymentHead_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Driver Dropdown */}
        <div>
          <LabelField htmlFor="driver_id">
            {t("tripSuspenseIssues.driver")}
          </LabelField>
          <SelectField
            id="driver_id"
            name="driver_id"
            options={employeesData}
            value={filters.driver_id || ""}
            onChange={handleChange}
            isMultiple={true}
          />
        </div>

        {/* Status Dropdown */}
        <div>
          <LabelField htmlFor="status">
            {t("tripSuspenseIssues.status")}
          </LabelField>
          <SelectField
            name="status"
            value={filters.status}
            onChange={handleChange}
            placeholder={t("tripSuspenseIssues.select_status")}
            options={[
              { label: t("tripSuspenseIssues.pending"), value: "pending" },
              { label: t("tripSuspenseIssues.approved"), value: "approved" },
              { label: t("tripSuspenseIssues.declined"), value: "declined" },
            ]}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">
            {t("tripSuspenseIssues.start_end_date")}
          </LabelField>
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
    </SearchCard>
  );
}
