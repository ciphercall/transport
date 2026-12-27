import React, { useEffect } from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function TripCustomerBilltFilter({
  filters,
  setFilters,
  onSearch,
  onReset,
  handlePrint,
  print,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const {
    tripsData,
    customerData,
    accountLedgerNamesData,
    incomesAllData,
    employeesData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (customerData.length === 0) fetchData("customers");
    if (accountLedgerNamesData.length === 0) fetchData("accountLedgerNames");
    if (incomesAllData.length === 0) fetchData("incomeNames");
    if (employeesData.length === 0) fetchData("employees");
  }, []);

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
      link="/create-t-cus-b"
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
            {t("tripCustomerBills.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={filters.trip_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* head_id */}
        <div>
          <LabelField htmlFor="head_id">
            {t("tripCustomerBills.head")}
          </LabelField>
          <SelectField
            id="head_id"
            name="head_id"
            options={incomesAllData}
            value={filters.head_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Customer Dropdown */}
        <div>
          <LabelField htmlFor="customer_id">
            {t("tripCustomerBills.customer")}
          </LabelField>
          <SelectField
            id="customer_id"
            name="customer_id"
            options={customerData}
            value={filters.customer_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Driver Dropdown */}
        <div>
          <LabelField htmlFor="driverId">
            {t("tripCustomerBills.driver")}
          </LabelField>
          <SelectField
            id="driverId"
            name="driverId"
            options={employeesData}
            value={filters.driverId}
            onChange={handleChange}
            isMultiple
          />
        </div>

        {/* Status Dropdown */}
        <div>
          <LabelField htmlFor="status">
            {t("tripCustomerBills.status")}
          </LabelField>
          <SelectField
            name="status"
            value={filters.status}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_status")}
            options={[
              { label: t("tripCustomerBills.pending"), value: "pending" },
              { label: t("tripCustomerBills.approved"), value: "approved" },
              { label: t("tripCustomerBills.declined"), value: "declined" },
            ]}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">
            {t("tripCustomerBills.start_end_date")}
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
