import React, { useEffect } from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import {
  SelectField,
  LabelField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  searchData,
  setSearchData,
  handleSearch,
  handleClear,
  statusOptions,
  handlePrint,
  data,
  print,
  printPermission,
  addPermission,
}) {
  const {
    vehiclesData,
    dealersData,
    employeesData,
    suppliersData,
    customerData,
    tripsData,
    fetchData,
  } = useGlobalData();
  const { t } = useTranslation();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (dealersData.length === 0) fetchData("dealers");
    if (employeesData.length === 0) fetchData("employees");
    if (suppliersData.length === 0) fetchData("suppliers");
    if (customerData.length === 0) fetchData("customers");
    if (tripsData.length === 0) fetchData("trips");
  }, []);

  const handleChange = (e) => {
    const name = e?.target?.name;
    const value = e?.target?.value;
    const label = e?.target?.label;

    setSearchData((prev) => ({
      ...prev,
      [name]: value,
      ...(name?.endsWith("Id") && label
        ? { [name.replace(/Id$/, "Name")]: label }
        : {}),
    }));
  };

  const handleDateChange = (name, value) => {
    setSearchData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  console.log("searchData", searchData);

  return (
    <SearchCard
      handleSearch={handleSearch}
      handleReset={handleClear}
      addBtn="true"
      handlePrint={handlePrint}
      printBtn="true"
      print={print}
      link="/trip-bookings"
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Vehicle */}
        <div>
          <LabelField>{t("tripInformationPage.vehicle")}</LabelField>
          <SelectField
            name="vehicleId"
            options={vehiclesData}
            value={searchData.vehicleId}
            onChange={(e) => {
              const value = e.target.value;
              const selected = vehiclesData.find((v) => v.value == value);

              handleChange({
                target: {
                  ...e.target,
                  label: selected?.label,
                },
              });
            }}
            isMultiple
          />
        </div>

        {/* Trip Title */}
        <div>
          <LabelField>{t("tripInformationPage.trip_title")}</LabelField>
          <SelectField
            name="tripId"
            options={tripsData}
            value={searchData.tripId}
            onChange={(e) => {
              const value = e.target.value;

              const selected = data?.find((item) => item.id == value);

              console.log("selected", selected);

              handleChange({
                target: {
                  ...e.target,
                  label: selected?.tripTitle,
                },
              });
            }}
          />
        </div>

        {/* Customer */}
        <div>
          <LabelField>{t("tripInformationPage.customer")}</LabelField>
          <SelectField
            name="customerId"
            options={customerData}
            value={searchData.customerId}
            onChange={(e) => {
              const value = e.target.value;
              const selected = customerData.find((v) => v.value == value);

              handleChange({
                target: {
                  ...e.target,
                  label: selected?.label,
                },
              });
            }}
          />
        </div>

        {/*supplierId */}
        <div>
          <LabelField>{t("tripInformationPage.supplier")}</LabelField>
          <SelectField
            name="supplierId"
            value={searchData.supplierId}
            options={suppliersData}
            onChange={(e) => {
              const value = e.target.value;
              const selected = suppliersData.find((v) => v.value == value);

              handleChange({
                target: {
                  ...e.target,
                  label: selected?.label,
                },
              });
            }}
          />
        </div>

        {/* Trip Driver */}
        <div>
          <LabelField>{t("tripInformationPage.driver")}</LabelField>
          <SelectField
            name="driverId"
            options={employeesData}
            value={searchData.driverId}
            onChange={(e) => {
              const value = e.target.value;
              const selected = employeesData.find((v) => v.value == value);

              handleChange({
                target: {
                  ...e.target,
                  label: selected?.label,
                },
              });
            }}
            isMultiple
          />
        </div>

        <div>
          <LabelField>{t("tripInformationPage.start_date")}</LabelField>
          <DatePickerField
            name="startDate"
            value={searchData.startDate}
            onChange={(date) => handleDateChange("startDate", date)}
          />
        </div>

        <div>
          <LabelField>{t("tripInformationPage.end_date")}</LabelField>
          <DatePickerField
            name="endDate"
            value={searchData.endDate}
            onChange={(date) => handleDateChange("endDate", date)}
          />
        </div>

        {/* Status */}
        <div>
          <LabelField>{t("tripInformationPage.status")}</LabelField>
          <SelectField
            name="status"
            options={statusOptions}
            value={searchData.status}
            onChange={handleChange}
          />
        </div>
      </div>
    </SearchCard>
  );
}
