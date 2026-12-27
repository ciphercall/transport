import React, { useEffect } from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function TripSupplierBilltFilter({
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
    suppliersData,
    accountLedgerNamesData,
    expensesAllData,
    employeesData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (suppliersData.length === 0) fetchData("suppliers");
    if (accountLedgerNamesData.length === 0) fetchData("accountLedgerNames");
    if (expensesAllData.length === 0) fetchData("expenseNames");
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
      link="/create-t-supp-b"
      addBtn="true"
      printBtn="true"
      handlePrint={handlePrint}
      print={print}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <LabelField htmlFor="trip_id">
            {t("tripSupplierBills.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={filters.trip_id}
            onChange={handleChange}
          />
        </div>

        {/* head_id */}
        <div>
          <LabelField htmlFor="head_id">
            {t("tripSupplierBills.head")}
          </LabelField>
          <SelectField
            id="head_id"
            name="head_id"
            options={expensesAllData}
            value={filters.head_id || ""}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="supplierId">
            {t("tripSupplierBills.supplier")}
          </LabelField>
          <SelectField
            id="supplierId"
            name="supplierId"
            options={suppliersData}
            value={filters.supplierId}
            onChange={handleChange}
          />
        </div>

        {/* Driver Dropdown */}
        <div>
          <LabelField htmlFor="driverId">
            {t("tripSupplierBills.driver")}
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

        <div>
          <LabelField htmlFor="status">
            {t("tripSupplierBills.status")}
          </LabelField>
          <SelectField
            name="status"
            value={filters.status}
            onChange={handleChange}
            placeholder={t("tripSupplierBills.select_status")}
            options={[
              { label: t("tripSupplierBills.pending"), value: "pending" },
              { label: t("tripSupplierBills.approved"), value: "approved" },
              { label: t("tripSupplierBills.declined"), value: "declined" },
            ]}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">
            {t("tripSupplierBills.start_end_date")}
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
